# coding=utf-8
"""从多个 B 站节点分段并行下载一个音频文件。

为什么不交给 yt-dlp:B 站给海外 IP 的直链常指向一个不稳定的节点(线上实测 HTTP 567 / 403),
yt-dlp 只会对着这一个节点重试,最后整首失败。同一条签名地址换到别的 upos 节点照样有效,
所以把文件切成小段,同时向几个节点要,哪个坏了就换别的接着下。

边下边播要求文件在最终路径上从头连续变长(ffmpeg 正在读,已播放秒数按已写字节算),
所以先到的后段留在内存里,按顺序追加;文件里任何时候都只有连续的开头部分。

节点列表、换节点的规则(中继地址不能换)、慢段补发的做法来自 Bilibili-thread-ripper
https://github.com/MrTangLuyao/Bilibili-thread-ripper
(MIT License, Copyright (c) 2026 Bilibili-thread-ripper contributors)。
"""

import logging
import os
import re
import threading
import time
from collections import deque
from urllib.parse import parse_qs, urlparse

import requests

log = logging.getLogger("bot")

# 带签名的地址只发给这些主机
MEDIA_HOST = re.compile(
    r'(?:^|\.)(?:bilivideo\.(?:com|cn|net)|szbdyd\.com|mountaintoys\.cn|nexusedgeio\.com|ahdohpiechei\.com)$'
    r'|^upos-[a-z0-9-]+\.akamaized\.net$')

# 可以互换的节点,按从香港 / 海外出口实测的快慢排
NODES = (
    'cn-hk-eq-01-03.bilivideo.com',
    'cn-hk-eq-01-01.bilivideo.com',
    'upos-sz-mirror08c.bilivideo.com',
    'upos-sz-mirrorcosov.bilivideo.com',
    'upos-sz-estgoss.bilivideo.com',
    'upos-sz-mirrorcos.bilivideo.com',
    'upos-sz-mirrorcoso1.bilivideo.com',
    'upos-sz-mirror14b.bilivideo.com',
    'upos-sz-mirrorbos.bilivideo.com',
    'upos-sz-mirrorali.bilivideo.com',
    'upos-sz-mirrorhw.bilivideo.com',
    'upos-sz-mirrorbd.bilivideo.com',
    'upos-sz-mirroraliov.bilivideo.com',
)

PIECE = 512 * 1024
WORKERS = 8
LOOKAHEAD = 24            # 最多比已写入的位置超前几段(内存里大约最多留 12 MB)
RACE = 4                  # 第一段同时问几个节点,谁先答用谁
PROVEN_WANTED = 3         # 已知能用的节点少于这么多时,顺便试试没用过的
CHUNK = 16 * 1024
CONNECT_TIMEOUT = 4
READ_TIMEOUT = 5          # 等第一个字节、或传输中途没有新数据,超过就换节点
ATTEMPT_TIMEOUT = 15      # 一段在一个节点上最多花多久(已收到的部分留着,换节点续传)
DUPLICATE_AFTER = 1.0     # 没有新段可下的线程,替已经下了这么久的最早一段再要一份
STALLED_AFTER = 30        # 这么久一点进展都没有就放弃这批地址
TICK = 0.25

CONTENT_RANGE = re.compile(r'bytes (\d+)-(\d+)/(\d+)', re.IGNORECASE)


class DownloadFailed(Exception):
    """这批地址下不下来(重新读取视频信息、拿新地址后可以再试)。reason 见 media.failure。"""

    def __init__(self, reason, detail):
        super().__init__(detail)
        self.reason = reason


class _Refused(Exception):
    def __init__(self, status, retry_after=0.0):
        super().__init__(f'HTTP {status}')
        self.status = status
        self.retry_after = retry_after

    @property
    def rate_limited(self):
        return self.status in (412, 429)


class _WrongData(Exception):
    """节点给的不是要的那一段:这个节点不能再用。"""


class _Interrupted(Exception):
    """传到一半断了 / 太慢。"""


def is_media_url(url):
    try:
        parts = urlparse(url or '')
        return parts.scheme == 'https' and bool(MEDIA_HOST.search((parts.hostname or '').lower()))
    except ValueError:
        return False


def handles(info):
    """yt-dlp 选好的格式能不能由这里下载:B 站媒体节点上的单个 https 文件。"""
    info = info or {}
    return not info.get('fragments') and not info.get('requested_formats') and is_media_url(info.get('url'))


def _is_relay(parts):
    # 中继(mcdn / P2P 缓存)的路径和签名是自己的一套,换到普通节点一律被拒绝
    return (not re.search(r'(?:bilivideo\.com|akamaized\.net)$', parts.hostname or '')
            or '.mcdn.' in f'.{parts.hostname}' or parts.path.startswith('/v1/resource/')
            or parse_qs(parts.query).get('os') == ['mcdn'])


def node_urls(url):
    """能拿到同一个文件的所有地址,原地址在最前面。"""
    parts = urlparse(url)
    if _is_relay(parts):
        return [url]
    swapped = [parts._replace(netloc=host).geturl() for host in NODES if host != parts.netloc.lower()]
    return [url] + swapped


class _Node:
    def __init__(self, url):
        self.url = url
        self.host = urlparse(url).netloc
        self.proven = False       # 给过正确的数据
        self.banned = False
        self.strikes = 0
        self.struck_at = 0.0
        self.retry_at = 0.0
        self.speed = 0.0          # 字节/秒,一条连接的平均值
        self.active = 0
        self.last_error = ''
        self.rate_limited = False


class _Piece:
    def __init__(self, start, end):
        self.start, self.end = start, end   # 两端都包含
        self.data = bytearray()             # 目前收到的最长的开头部分
        self.done = False
        self.nodes = set()                  # 正在下这一段的节点
        self.failed = set()                 # 在这一段上失败过的节点
        self.since = 0.0

    @property
    def size(self):
        return self.end - self.start + 1


class Download:
    """一次下载。run() 可以带着新地址反复调用:同一个文件从已写入的地方接着下。"""

    def __init__(self, path, hook, session=requests.Session):
        self.path = path
        self._hook = hook          # yt-dlp 的进度钩子;它抛异常就是要中止
        self._new_session = session
        self._file_key = None      # 地址里的路径就是文件的身份,和节点、签名无关
        self._total = None

    def run(self, info):
        url = info['url']
        key = urlparse(url).path
        offset = 0
        if key == self._file_key and self._total:
            try:
                offset = os.path.getsize(self.path)
            except OSError:
                pass
        if not 0 < offset <= (self._total or 0):
            offset, self._total = 0, None
            self._remove()
        self._file_key = key
        transfer = _Transfer(node_urls(url), info.get('http_headers') or {}, offset, self._total, self._new_session)
        try:
            transfer.run(self.path, self._hook)
        finally:
            self._total = transfer.total

    def abandon(self):
        """改由 yt-dlp 下载:它会接着盘上的文件续传,不能接在我们下的这一份后面。"""
        if self._file_key:
            self._remove()
            self._file_key = None

    def _remove(self):
        # 删掉而不是清空:正在读旧文件的 ffmpeg 还能把它读完
        if os.path.exists(self.path):
            os.remove(self.path)


class _Transfer:
    def __init__(self, urls, headers, offset, total, new_session):
        self.nodes = [_Node(url) for url in urls]
        self.headers = {**headers, 'Accept-Encoding': 'identity'}
        self.base = self.written = offset
        self.total = total
        self.new_session = new_session
        self.cond = threading.Condition()
        self.pieces = {}
        self.next_write = 0
        self.stopped = False
        self.error = None
        self.limit = WORKERS        # 被限流时减少同时的请求
        self.running = 0
        self.received = 0
        self.samples = deque()

    # ---- 主线程:按顺序写文件、报进度 ----

    def run(self, path, hook):
        started = time.monotonic()
        if self.total is not None and self.written >= self.total:
            hook({'status': 'finished', 'downloaded_bytes': self.total, 'total_bytes': self.total})
            return
        try:
            for i in range(WORKERS):
                threading.Thread(target=self._work, name=f'Bili-{i}', daemon=True).start()
            with open(path, 'ab') as f:
                self._collect(f, hook)
        finally:
            with self.cond:
                self.stopped = True
                self.pieces.clear()
                self.cond.notify_all()
        size = os.path.getsize(path) if os.path.exists(path) else 0
        if size != self.total:
            raise DownloadFailed('error', f'file has {size} bytes instead of {self.total}')
        hook({'status': 'finished', 'downloaded_bytes': self.total, 'total_bytes': self.total})
        log.info('bilibili: %.1f MB in %.1fs from %s', self.total / 1e6, time.monotonic() - started,
                 ', '.join(f'{n.host} ({n.speed / 1024:.0f} KB/s)' for n in self.nodes if n.proven))

    def _collect(self, f, hook):
        progress_at, progress_bytes = time.monotonic(), 0
        while True:
            with self.cond:
                ready = self._take_ready()
                if not ready and self.error is None:
                    self.cond.wait(TICK)
                    ready = self._take_ready()
                error, total, received = self.error, self.total, self.received
            now = time.monotonic()
            if total is not None:
                # 写之前先报一次大小:超过上限的文件在这里就中止了
                hook(self._progress(now, received))
            for data in ready:
                f.write(data)
                self.written += len(data)
            if ready:
                f.flush()  # 报进度之前落到文件里:播放端看到进度就会去读
                hook(self._progress(now, received))
            if total is not None and self.written >= total:
                return
            if error is not None:
                raise error
            if ready or received - progress_bytes >= 64 * 1024:
                progress_at, progress_bytes = now, received
            elif now - progress_at > STALLED_AFTER:
                raise self._failure('no data for %d s' % STALLED_AFTER)

    def _take_ready(self):
        ready = []
        while self.next_write in self.pieces and self.pieces[self.next_write].done:
            ready.append(self.pieces.pop(self.next_write).data)
            self.next_write += 1
        if ready:
            self.cond.notify_all()  # 窗口往前走了
        return ready

    def _progress(self, now, received):
        self.samples.append((now, received))
        while len(self.samples) > 2 and now - self.samples[0][0] > 5:
            self.samples.popleft()
        span = now - self.samples[0][0]
        speed = (received - self.samples[0][1]) / span if span >= 0.5 else None
        return {'status': 'downloading', 'downloaded_bytes': self.written, 'total_bytes': self.total,
                'speed': speed, 'eta': (self.total - self.written) / speed if speed else None}

    def _failure(self, why):
        limited = any(n.rate_limited for n in self.nodes)
        tried = ', '.join(f'{n.host}: {n.last_error}' for n in self.nodes if n.last_error)
        return DownloadFailed('rate_limited' if limited else 'network', f'{why} ({tried})')

    # ---- 下载线程 ----

    def _work(self):
        session = self.new_session()
        try:
            while True:
                job = self._next_job()
                if job is None:
                    return
                self._attempt(session, *job)
        except Exception as e:
            log.exception('bilibili: download worker crashed')
            with self.cond:
                self.error = self.error or DownloadFailed('error', repr(e))
                self.cond.notify_all()
        finally:
            session.close()

    def _next_job(self):
        with self.cond:
            while not self.stopped and self.error is None:
                if all(n.banned for n in self.nodes):
                    self.error = self._failure('every node refused')
                    self.cond.notify_all()
                    return None
                if self.running < self.limit:
                    now = time.monotonic()
                    piece = self._pick_piece(now)
                    node = piece and self._pick_node(piece, now)
                    if node:
                        if not piece.nodes:
                            piece.since = now
                        piece.nodes.add(node)
                        node.active += 1
                        self.running += 1
                        return piece, node, bytearray(piece.data)
                self.cond.wait(TICK)
            return None

    def _pick_piece(self, now):
        if self.total is None:
            # 还不知道文件多大:几个节点一起抢第一段
            first = self.pieces.setdefault(0, _Piece(self.base, self.base + PIECE - 1))
            return first if not first.done and len(first.nodes) < RACE else None
        duplicate = None
        for i in range(self.next_write, self.next_write + LOOKAHEAD):
            start = self.base + i * PIECE
            if start >= self.total:
                break
            piece = self.pieces.get(i)
            if piece is None:
                piece = self.pieces[i] = _Piece(start, min(start + PIECE, self.total) - 1)
            if piece.done:
                continue
            if not piece.nodes:
                return piece
            if duplicate is None and len(piece.nodes) == 1 and now - piece.since > DUPLICATE_AFTER:
                duplicate = piece
        return duplicate

    def _pick_node(self, piece, now):
        free = [n for n in self.nodes if not n.banned and n.retry_at <= now]
        usable = [n for n in free if n not in piece.nodes and n not in piece.failed]
        if not usable:
            usable = [n for n in free if n not in piece.nodes]
        proven = [n for n in usable if n.proven]
        untried = [n for n in usable if not n.proven and not n.active]
        known = sum(n.proven and not n.banned for n in self.nodes)
        trying = sum(not n.proven and n.active > 0 for n in self.nodes)
        if untried and (not proven or known + trying < PROVEN_WANTED):
            return untried[0]
        return max(proven, key=lambda n: n.speed / (n.active + 1), default=None)

    def _attempt(self, session, piece, node, data):
        started = time.monotonic()
        had = len(data)
        error = None
        try:
            self._fetch(session, piece, node, data, started)
        except (_Refused, _WrongData, _Interrupted, requests.RequestException, OSError) as e:
            error = e
        except Exception as e:  # urllib3 读正文时的异常不都包成 requests 的
            error = _Interrupted(repr(e))
        with self.cond:
            self.running -= 1
            node.active -= 1
            piece.nodes.discard(node)
            self._judge(node, piece, error, len(data) - had, started)
            self.cond.notify_all()

    def _fetch(self, session, piece, node, data, started):
        first, last = piece.start + len(data), piece.end
        # 不跟随跳转:目标可能不是 B 站的媒体节点
        resp = session.get(node.url, headers={**self.headers, 'Range': f'bytes={first}-{last}'}, stream=True,
                           timeout=(CONNECT_TIMEOUT, READ_TIMEOUT), allow_redirects=False)
        complete = False
        try:
            if resp.status_code != 206:
                if resp.status_code == 200:
                    raise _WrongData('ignored the Range header')
                raise _Refused(resp.status_code, _seconds(resp.headers.get('Retry-After')))
            end = self._check_range(resp.headers.get('Content-Range'), piece, first, last)
            left = end - first + 1
            while left > 0:
                chunk = resp.raw.read1(min(left, CHUNK), decode_content=False)
                if not chunk:
                    raise _Interrupted('connection closed early')
                left -= len(chunk)
                with self.cond:
                    if self.stopped or piece.done:
                        return  # 别的节点先下完了这一段
                    if not node.proven:
                        node.proven = True
                        self.cond.notify_all()
                    data += chunk
                    self.received += len(chunk)
                    if len(data) > len(piece.data):
                        piece.data = data
                    if len(data) >= piece.size:
                        piece.done = True
                        self.cond.notify_all()
                if left and time.monotonic() - started > ATTEMPT_TIMEOUT:
                    raise _Interrupted('too slow')
            complete = not getattr(resp.raw, 'length_remaining', 0)
        finally:
            if complete:
                resp.raw.release_conn()  # 连接留着下一段接着用
            else:
                resp.close()

    def _check_range(self, value, piece, first, last):
        """核对节点回的是不是要的那一段;返回这次实际给到哪个字节。"""
        m = CONTENT_RANGE.fullmatch((value or '').strip())
        if not m:
            raise _WrongData(f'bad Content-Range {value!r}')
        start, end, total = map(int, m.groups())
        with self.cond:
            if start != first or not first <= end <= last or end >= total \
                    or (self.total is not None and total != self.total):
                raise _WrongData(f'bad Content-Range {value!r} for {first}-{last}/{self.total}')
            if self.total is None:
                self.total = total
                piece.end = min(piece.end, total - 1)
                self.cond.notify_all()
        return end

    def _judge(self, node, piece, error, got, started):
        now = time.monotonic()
        if got >= 64 * 1024:
            speed = got / max(now - started, 0.001)
            node.speed = node.speed * 0.6 + speed * 0.4 if node.speed else speed
        if error is None:
            node.strikes = 0
            return
        if self.stopped:
            return
        node.last_error = str(error) or type(error).__name__
        piece.failed.add(node)
        if isinstance(error, _WrongData):
            node.banned = True
        elif got:
            # 传了一部分才断:数据留着,换个节点接着下
            node.speed *= 0.5
            node.retry_at = now + 1
        elif started >= node.struck_at:  # 同一时刻的几条连接一起断只算一次
            node.strikes += 1
            node.struck_at = now
            refused = isinstance(error, _Refused)
            if refused and error.rate_limited:
                node.rate_limited = True
                self.limit = max(2, self.limit // 2)
                node.retry_at = now + min(STALLED_AFTER / 2, max(error.retry_after, 2 ** node.strikes))
            else:
                node.retry_at = now + node.strikes
            if node.strikes >= (4 if node.proven or node.rate_limited else 2):
                node.banned = True
        if node.banned:
            log.info('bilibili: not using %s any more: %s', node.host, node.last_error)


def _seconds(value):
    try:
        return max(0.0, float(value))
    except (TypeError, ValueError):
        return 0.0
