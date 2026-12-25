# coding=utf-8
"""一首歌放不了的原因代码,以及从 yt-dlp 的报错认出是哪一种。

给人看的句子在 lang/*.json 的 fail_<代码>(Discord 频道)和 webui/src/i18n 的 notice.<代码>(网页、Activity);
加一个代码要把这几处都写上,tests/test_notices.py 会检查。"""

import re

REASONS = (
    'unavailable',    # 删了、私密、地区限制
    'login',          # 要登录 / 会员
    'rate_limited',   # 网站暂时拒绝 bot
    'network',        # 下载一直失败
    'not_started',    # 首映 / 直播还没开始
    'not_live',       # 当直播点的,但它现在不是直播
    'stream_down',    # 直播、电台停了或连不上
    'unreadable',     # 链接里没有能放的东西
    'collection',     # 是一整个合集,不是一首歌
    'too_long',       # params: duration, max
    'too_big',        # params: max
    'too_slow',
    'banned',
    'file_missing',
    'unplayable',     # 文件坏了 / 格式放不了
    'removed',        # 从曲库里删掉了
    'error',          # bot 自己出错
)

# 从上往下第一个匹配的算:YouTube 的"确认你不是机器人"里也有 sign in,私密视频的提示里也有
_PATTERNS = [(reason, re.compile(pattern, re.IGNORECASE)) for reason, pattern in (
    ('error', r"no space left|permission denied|read-only file system"),
    ('rate_limited', r"\b(?:412|429|352)\b|not a bot|rate.?limit|too many requests|request is blocked"),
    ('not_started', r"premieres? in|will begin in|not yet (?:started|aired)|has not started"),
    ('unavailable', r"deleted|geo.?restrict|private|unavailable|not available|no longer|terminated|removed"
                    r"|does not exist|\b(?:404|410)\b|your country"),
    ('login', r"log.?in|sign.?in|members?.only|premium|supporter|subscri|purchase|paid|confirm your age|cookies"),
    ('unreadable', r"unsupported url|not a valid url|no video formats|requested format"),
    ('network', r"http error|timed? ?out|connection|resolv|unreachable|ssl|unable to download|refused|incomplete"),
)]


def classify(text, default='unreadable'):
    """yt-dlp 的报错 -> 原因代码。"""
    for reason, pattern in _PATTERNS:
        if pattern.search(text or ''):
            return reason
    return default
