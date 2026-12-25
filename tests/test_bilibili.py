# coding=utf-8
"""B 站多节点分段下载(media/bilibili.py):顺序写入、换节点、续传、坏回应、限流、中止,
以及 URLItem._download 什么时候用它。网络是假的:每个节点按名字编排行为。"""
import collections
import configparser
import os
import re
import sys
import threading
import time
from unittest import mock
from urllib.parse import urlparse

import pytest
import requests

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import constants  # noqa: E402
import util  # noqa: E402
import variables as var  # noqa: E402
from media import bilibili  # noqa: E402

ORIGINAL = 'upos-sz-mirrorcosov.bilivideo.com'
FAST = bilibili.NODES[0]
PATH = '/upgcxcode/1/2/3/3-1-30280.m4s'
URL = f'https://{ORIGINAL}{PATH}?upsig=abc&os=cosov'
DATA = os.urandom(3 * 1024 * 1024 + 123)


class Raw:
    def __init__(self, net, body, announced, delay=0.0):
        self.net, self.body, self.announced, self.delay = net, body, announced, delay
        self.length_remaining = announced

    def read1(self, n, decode_content=False):
        if self.delay:
            time.sleep(self.delay)
        chunk, self.body = self.body[:n], self.body[n:]
        self.length_remaining -= len(chunk)
        return chunk

    def release_conn(self):
        self.net.released += 1


class Response:
    def __init__(self, net, status=206, headers=None, body=b'', announced=None, delay=0.0):
        self.status_code = status
        self.headers = headers or {}
        self.raw = Raw(net, body, len(body) if announced is None else announced, delay)

    def close(self):
        pass


class Net:
    """behave[host](start, end, 第几次) -> Response / 抛异常 / None(照常给数据);没写的节点一律 403。"""

    def __init__(self, data=DATA, behave=None):
        self.data, self.behave = data, behave or {}
        self.requests = []
        self.count = collections.Counter()
        self.released = 0
        self.lock = threading.Lock()

    def session(self):
        return self

    def close(self):
        pass

    def part(self, start, end, **kwargs):
        end = min(end, len(self.data) - 1)
        return Response(self, headers={'Content-Range': f'bytes {start}-{end}/{len(self.data)}'},
                        body=self.data[start:end + 1], **kwargs)

    def get(self, url, headers, stream, timeout, allow_redirects):
        assert stream and not allow_redirects
        host = urlparse(url).netloc
        start, end = map(int, re.fullmatch(r'bytes=(\d+)-(\d+)', headers['Range']).groups())
        with self.lock:
            self.requests.append((host, start, end, headers, url))
            self.count[host] += 1
            nth = self.count[host]
        if host not in self.behave:
            return Response(self, status=403)
        return self.behave[host](start, end, nth) or self.part(start, end)


def fine(start, end, nth):
    return None


@pytest.fixture(autouse=True)
def fast_clock(monkeypatch):
    monkeypatch.setattr(bilibili, 'TICK', 0.01)


def fetch(net, path, hook=lambda d: None, url=URL, headers=None):
    download = bilibili.Download(str(path), hook, session=net.session)
    download.run({'url': url, 'http_headers': headers or {'Referer': 'https://www.bilibili.com/'}})
    return download


# ---- 地址 -----------------------------------------------------------------------------

@pytest.mark.parametrize('url, expected', [
    (URL, True),
    ('https://upos-hz-mirrorakam.akamaized.net/upgcxcode/a.m4s', True),
    ('https://xy1x2x3x4xy.mcdn.bilivideo.cn:8082/v1/resource/a.m4s', True),
    ('http://upos-sz-mirrorcosov.bilivideo.com/a.m4s', False),     # 不是 https
    ('https://bilivideo.com.evil.example/a.m4s', False),
    ('https://evilbilivideo.com/a.m4s', False),
    ('https://other.akamaized.net/a.m4s', False),
    ('https://rr1.googlevideo.com/videoplayback', False),
    ('https://[broken/a', False),
    (None, False),
])
def test_only_bilibili_media_hosts(url, expected):
    assert bilibili.is_media_url(url) is expected


def test_handles_only_a_single_plain_file():
    assert bilibili.handles({'url': URL})
    assert not bilibili.handles({'url': URL, 'fragments': [{}]})
    assert not bilibili.handles({'url': URL, 'requested_formats': [{}, {}]})
    assert not bilibili.handles({})
    assert not bilibili.handles(None)


def test_swapped_nodes_keep_path_and_signature():
    urls = bilibili.node_urls(URL)
    assert urls[0] == URL
    assert len(urls) == len(set(urls)) == len(bilibili.NODES)
    for url in urls:
        assert url.endswith(f'{PATH}?upsig=abc&os=cosov') and bilibili.is_media_url(url)


@pytest.mark.parametrize('url', [
    'https://xy1x2x3x4xy.mcdn.bilivideo.cn:8082/v1/resource/a.m4s?x=1',
    'https://upos-sz-mirrorcos.bilivideo.com/upgcxcode/a.m4s?os=mcdn',
    'https://abc.szbdyd.com/upgcxcode/a.m4s',
])
def test_relay_addresses_are_not_swapped(url):
    assert bilibili.node_urls(url) == [url]


# ---- 正常下载 ---------------------------------------------------------------------------

def test_pieces_arriving_out_of_order_are_written_in_order(tmp_path):
    path = tmp_path / 'song'
    seen = []

    def slow_start(start, end, nth):
        # 开头这一段最慢:后面的都先到
        if start == 0:
            time.sleep(0.15)

    def hook(d):
        # 报出去的进度必须已经在文件里,而且是从头连续的
        on_disk = path.read_bytes()
        assert len(on_disk) >= d['downloaded_bytes']
        assert DATA.startswith(on_disk)
        seen.append(d)

    net = Net(behave={ORIGINAL: slow_start, FAST: slow_start})
    fetch(net, path, hook)
    assert path.read_bytes() == DATA
    assert seen[-1]['status'] == 'finished'
    assert all(d['total_bytes'] == len(DATA) for d in seen)
    done = [d['downloaded_bytes'] for d in seen]
    assert done == sorted(done)
    assert net.released  # 连接接着用,不是每段重连


def test_sends_ytdlp_headers_to_bilibili_hosts_only(tmp_path):
    net = Net(behave={ORIGINAL: fine})
    fetch(net, tmp_path / 'song', headers={'Referer': 'https://www.bilibili.com/', 'User-Agent': 'UA'})
    for _, _, _, headers, url in net.requests:
        assert headers['Referer'] == 'https://www.bilibili.com/' and headers['User-Agent'] == 'UA'
        assert headers['Accept-Encoding'] == 'identity'
        assert bilibili.is_media_url(url)


def test_small_file(tmp_path):
    net = Net(data=b'tiny', behave={ORIGINAL: fine})
    fetch(net, tmp_path / 'song')
    assert (tmp_path / 'song').read_bytes() == b'tiny'


def test_memory_window_is_bounded(tmp_path, monkeypatch):
    monkeypatch.setattr(bilibili, 'PIECE', 64 * 1024)
    monkeypatch.setattr(bilibili, 'LOOKAHEAD', 4)
    monkeypatch.setattr(bilibili, 'DUPLICATE_AFTER', 60)
    net = Net(behave={ORIGINAL: lambda start, end, nth: start == 0 and time.sleep(0.3) or None})
    net.behave[FAST] = net.behave[ORIGINAL]
    written = []
    path = tmp_path / 'song'
    real_get = net.get

    def get(url, **kwargs):
        start = int(kwargs['headers']['Range'][6:].split('-')[0])
        written.append(start - (path.stat().st_size if path.exists() else 0))
        return real_get(url, **kwargs)

    net.get = get
    fetch(net, path)
    assert path.read_bytes() == DATA
    # 一整窗刚交给写文件的线程、还没落盘时,下一窗已经可以开始下
    assert max(written) <= 2 * 4 * 64 * 1024


# ---- 坏节点 -----------------------------------------------------------------------------

@pytest.mark.parametrize('broken', [
    lambda net: lambda s, e, n: Response(net, status=567),
    lambda net: lambda s, e, n: Response(net, status=403),
    lambda net: lambda s, e, n: Response(net, status=302, headers={'Location': 'https://example.com/'}),
    lambda net: mock.Mock(side_effect=requests.ConnectionError('reset')),
    lambda net: mock.Mock(side_effect=requests.ReadTimeout('no first byte')),
], ids=['567', '403', 'redirect', 'connection', 'timeout'])
def test_dead_original_node_fails_over(tmp_path, broken):
    net = Net(behave={FAST: fine})
    net.behave[ORIGINAL] = broken(net)
    fetch(net, tmp_path / 'song')
    assert (tmp_path / 'song').read_bytes() == DATA
    assert net.count[ORIGINAL] <= 2 + bilibili.RACE  # 不会一直敲坏掉的节点


def test_interrupted_piece_resumes_on_another_node(tmp_path, monkeypatch):
    monkeypatch.setattr(bilibili, 'RACE', 1)
    cut = 100_000
    net = Net()

    def cuts_off(start, end, nth):
        end = min(end, len(DATA) - 1)
        return Response(net, headers={'Content-Range': f'bytes {start}-{end}/{len(DATA)}'},
                        body=DATA[start:start + cut], announced=end - start + 1)

    net.behave = {ORIGINAL: cuts_off, FAST: fine}
    fetch(net, tmp_path / 'song')
    assert (tmp_path / 'song').read_bytes() == DATA
    resumed = [r for r in net.requests if r[1] % bilibili.PIECE]
    assert resumed and all(r[1] % bilibili.PIECE % cut == 0 for r in resumed)  # 只要剩下的


@pytest.mark.parametrize('header', [None, 'bytes */100', 'bytes 5-9/{total}', 'bytes {start}-{end}/{end}',
                                    'bytes {start}-99999999/999999999', 'garbage'])
def test_wrong_content_range_never_reaches_the_file(tmp_path, header):
    net = Net(behave={FAST: fine})

    def liar(start, end, nth):
        value = header and header.format(start=start, end=end, total=len(DATA))
        return Response(net, headers={'Content-Range': value} if value else {}, body=b'\0' * (end - start + 1))

    net.behave[ORIGINAL] = liar
    fetch(net, tmp_path / 'song')
    assert (tmp_path / 'song').read_bytes() == DATA


def test_node_with_a_different_file_is_dropped(tmp_path, monkeypatch):
    monkeypatch.setattr(bilibili, 'RACE', 1)
    net = Net(behave={ORIGINAL: fine})
    net.behave[FAST] = lambda start, end, nth: Response(
        net, headers={'Content-Range': f'bytes {start}-{end}/{len(DATA) + 7}'}, body=b'\0' * (end - start + 1))
    fetch(net, tmp_path / 'song')
    assert (tmp_path / 'song').read_bytes() == DATA


def test_whole_file_answer_is_rejected(tmp_path):
    net = Net(behave={FAST: fine})
    net.behave[ORIGINAL] = lambda s, e, n: Response(net, status=200, body=DATA)
    fetch(net, tmp_path / 'song')
    assert (tmp_path / 'song').read_bytes() == DATA


def test_stuck_piece_is_requested_from_a_second_node(tmp_path, monkeypatch):
    monkeypatch.setattr(bilibili, 'DUPLICATE_AFTER', 0.05)
    release = threading.Event()
    asked = []

    def first_request_for_the_second_piece_hangs(start, end, nth):
        if start == bilibili.PIECE:
            asked.append(start)
            if len(asked) == 1:
                release.wait(5)

    net = Net(behave={ORIGINAL: first_request_for_the_second_piece_hangs,
                      FAST: first_request_for_the_second_piece_hangs})
    started = time.monotonic()
    fetch(net, tmp_path / 'song')
    release.set()
    assert time.monotonic() - started < 4
    assert len(asked) == 2
    assert (tmp_path / 'song').read_bytes() == DATA


# ---- 整批失败 ----------------------------------------------------------------------------

def test_every_node_refusing_is_a_network_failure(tmp_path):
    net = Net()
    with pytest.raises(bilibili.DownloadFailed) as e:
        fetch(net, tmp_path / 'song')
    assert e.value.reason == 'network'
    assert 'HTTP 403' in str(e.value)
    assert max(net.count.values()) <= 2


@pytest.mark.parametrize('status', [412, 429])
def test_rate_limit_backs_off_and_is_named(tmp_path, monkeypatch, status):
    monkeypatch.setattr(bilibili, 'STALLED_AFTER', 1)
    net = Net()
    net.behave = {urlparse(u).netloc: lambda s, e, n: Response(net, status=status, headers={'Retry-After': '60'})
                  for u in bilibili.node_urls(URL)}
    with pytest.raises(bilibili.DownloadFailed) as e:
        fetch(net, tmp_path / 'song')
    assert e.value.reason == 'rate_limited'
    assert max(net.count.values()) <= 3  # 等着,不接着敲


def test_silence_gives_up(tmp_path, monkeypatch):
    monkeypatch.setattr(bilibili, 'STALLED_AFTER', 0.3)
    release = threading.Event()
    net = Net()
    net.behave = {urlparse(u).netloc: lambda s, e, n: release.wait(5) and None for u in bilibili.node_urls(URL)}
    with pytest.raises(bilibili.DownloadFailed) as e:
        fetch(net, tmp_path / 'song')
    release.set()
    assert e.value.reason == 'network'


def test_hook_exception_stops_everything(tmp_path):
    class Stop(Exception):
        pass

    def hook(d):
        raise Stop

    net = Net(behave={ORIGINAL: lambda s, e, n: time.sleep(0.02)})
    with pytest.raises(Stop):
        fetch(net, tmp_path / 'song', hook)
    assert (tmp_path / 'song').stat().st_size == 0  # 大小一知道就报了,一个字节都没写
    deadline = time.monotonic() + 5
    while any(t.name.startswith('Bili-') for t in threading.enumerate()) and time.monotonic() < deadline:
        time.sleep(0.02)
    assert not [t for t in threading.enumerate() if t.name.startswith('Bili-')]


def test_threads_already_started_stop_when_no_more_can_start(tmp_path, monkeypatch):
    # 容器有线程数上限:开到一半开不出来时,已经开了的不能一直留着
    real = threading.Thread.start

    def start(self):
        if self.name == 'Bili-3':
            raise RuntimeError("can't start new thread")
        real(self)

    monkeypatch.setattr(threading.Thread, 'start', start)
    with pytest.raises(RuntimeError):
        fetch(Net(behave={ORIGINAL: fine}), tmp_path / 'song')
    deadline = time.monotonic() + 5
    while any(t.name.startswith('Bili-') for t in threading.enumerate()) and time.monotonic() < deadline:
        time.sleep(0.02)
    assert not [t for t in threading.enumerate() if t.name.startswith('Bili-')]


def test_fresh_address_resumes_the_same_file(tmp_path):
    path = tmp_path / 'song'
    net = Net()
    dead_after = 4

    def dies(start, end, nth):
        return Response(net, status=403) if nth > dead_after else None

    net.behave = {ORIGINAL: dies}
    download = bilibili.Download(str(path), lambda d: None, session=net.session)
    with pytest.raises(bilibili.DownloadFailed):
        download.run({'url': URL})
    kept = path.stat().st_size
    assert kept and DATA.startswith(path.read_bytes())
    net.requests.clear()
    net.behave = {FAST: fine}
    download.run({'url': f'https://{FAST}{PATH}?upsig=new'})
    assert path.read_bytes() == DATA
    assert min(r[1] for r in net.requests) == kept


def test_another_file_starts_over(tmp_path):
    path = tmp_path / 'song'
    net = Net(behave={ORIGINAL: lambda s, e, n: Response(net, status=403) if n > 4 else None})
    download = bilibili.Download(str(path), lambda d: None, session=net.session)
    with pytest.raises(bilibili.DownloadFailed):
        download.run({'url': URL})
    net.data, net.behave = DATA[::-1], {ORIGINAL: fine}
    download.run({'url': URL.replace('30280', '30232')})
    assert path.read_bytes() == DATA[::-1]


def test_leftovers_of_an_earlier_run_are_not_continued(tmp_path):
    path = tmp_path / 'song'
    path.write_bytes(b'old')
    fetch(Net(behave={ORIGINAL: fine}), path)
    assert path.read_bytes() == DATA


# ---- URLItem._download --------------------------------------------------------------------

class FakeYDL:
    """页面每次给 pages 里的下一个结果;process_ie_result 是 yt-dlp 自己下载。"""
    pages, downloads = [], []

    def __init__(self, opts):
        self.opts, self.cookiejar = opts, mock.MagicMock()

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False

    def extract_info(self, url, download=True):
        assert not download
        page = FakeYDL.pages.pop(0)
        if isinstance(page, Exception):
            raise page
        return dict(page)

    def process_ie_result(self, info, download=True):
        FakeYDL.downloads.append(info)
        with open(self.opts['outtmpl'], 'ab') as f:
            f.write(b'yt-dlp')
        return {'requested_downloads': [{'filepath': self.opts['outtmpl']}]}


@pytest.fixture
def item(monkeypatch, tmp_path):
    import media.url
    cfg = configparser.ConfigParser(interpolation=None, allow_no_value=True)
    cfg.read(util.solve_filepath('configuration.default.ini'), encoding='utf-8')
    cfg.set('bot', 'tmp_folder_max_size', '-1')
    cfg.set('bot', 'download_attempts', '3')
    monkeypatch.setattr(var, 'config', cfg)
    monkeypatch.setattr(var, 'tmp_folder', str(tmp_path) + os.sep)
    monkeypatch.setattr(var, 'store', None, raising=False)
    monkeypatch.setattr(media.url.youtube_dl, 'YoutubeDL', FakeYDL)
    monkeypatch.setattr(media.url.time, 'sleep', lambda s: None)
    monkeypatch.setattr(media.url.artwork, 'ensure', lambda *a, **k: None)
    constants.load_lang('en_US')
    FakeYDL.pages, FakeYDL.downloads = [{'id': 'x', 'url': URL}] * 5, []
    item = media.url.URLItem('https://www.bilibili.com/video/BV1xx411c7mu')
    item.title, item.duration, item.ready = 'Song', 200, 'validated'
    return item


def use_net(monkeypatch, net):
    real = bilibili.Download
    monkeypatch.setattr(bilibili, 'Download', lambda path, hook: real(path, hook, session=net.session))
    return net


def test_item_downloads_bilibili_audio_itself(item, monkeypatch):
    use_net(monkeypatch, Net(behave={FAST: fine}))
    assert item._download()
    with open(item.path, 'rb') as f:
        assert f.read() == DATA
    assert item.is_ready() and item.stage == 'ready'
    assert item.total_bytes == len(DATA)
    assert not FakeYDL.downloads
    assert not os.path.exists(item._incomplete_marker_path())


@pytest.mark.parametrize('streaming', ['True', 'False'])
def test_item_being_downloaded_is_marked_incomplete(item, monkeypatch, streaming):
    # 下到一半进程没了,留下的半截文件不能被当成下载完成(关掉边下边播时也一样)
    var.config.set('bot', 'stream_while_downloading', streaming)
    marked = []
    use_net(monkeypatch, Net(behave={
        ORIGINAL: lambda s, e, n: marked.append(os.path.exists(item._incomplete_marker_path()))}))
    assert item._download()
    assert marked and all(marked)
    assert not os.path.exists(item._incomplete_marker_path())


def test_item_reads_the_page_again_when_every_node_refuses(item, monkeypatch):
    net = use_net(monkeypatch, Net())
    refused = []

    def revived(start, end, nth):
        return None if len(FakeYDL.pages) < 4 else refused.append(start) or Response(net, status=403)

    net.behave = {ORIGINAL: revived}
    assert item._download()
    assert refused and len(FakeYDL.pages) == 3
    with open(item.path, 'rb') as f:
        assert f.read() == DATA


def test_item_failure_carries_the_reason(item, monkeypatch):
    from media.item import PreparationFailedError
    use_net(monkeypatch, Net())
    with pytest.raises(PreparationFailedError) as e:
        item._download()
    assert item.failure is e.value and e.value.reason == 'network'
    assert item.is_failed() and not os.path.exists(item.path)


def test_item_size_cap_stops_before_writing(item, monkeypatch):
    from media.item import PreparationFailedError
    var.config.set('bot', 'max_download_mb', '1')
    use_net(monkeypatch, Net(behave={ORIGINAL: fine, FAST: fine}))
    with pytest.raises(PreparationFailedError) as e:
        item._download()
    assert (e.value.reason, e.value.params) == ('too_big', {'max': '1 MB'})
    assert len(FakeYDL.pages) == 4  # 不重试
    assert not os.path.exists(item.path)


def test_deleted_video_is_named_as_such(item):
    import yt_dlp
    from media.item import PreparationFailedError
    FakeYDL.pages = [yt_dlp.utils.DownloadError('This video may be deleted or geo-restricted.')] * 3
    with pytest.raises(PreparationFailedError) as e:
        item._download()
    assert e.value.reason == 'unavailable'


@pytest.mark.parametrize('page', [
    {'id': 'x', 'url': 'https://example.com/a.m4a'},
    {'id': 'x', 'url': URL, 'fragments': [{'url': URL}]},
])
def test_everything_else_stays_with_ytdlp(item, monkeypatch, page):
    net = use_net(monkeypatch, Net(behave={ORIGINAL: fine}))
    FakeYDL.pages = [page]
    assert item._download()
    assert FakeYDL.downloads and not net.requests


def test_ytdlp_never_continues_our_partial_file(item, monkeypatch):
    net = use_net(monkeypatch, Net())
    net.behave = {ORIGINAL: lambda s, e, n: Response(net, status=403) if n > 4 else None}
    FakeYDL.pages = [{'id': 'x', 'url': URL}, {'id': 'x', 'url': 'https://example.com/a.m4a'}]
    assert item._download()
    with open(item.path, 'rb') as f:
        assert f.read() == b'yt-dlp'
