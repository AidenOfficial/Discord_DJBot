# coding=utf-8
"""Discord 账号的资料。bot 和 Web 两边都用,所以不放在 web_* 里。"""

CDN_BASE = 'https://cdn.discordapp.com'


def avatar_url(user):
    """user:{'id', 'avatar'(hash,没设头像是空)}。没设头像的给 Discord 的默认头像。"""
    if not user or not user.get('id'):
        return None
    if user.get('avatar'):
        return f"{CDN_BASE}/avatars/{user['id']}/{user['avatar']}.png?size=128"
    try:
        index = (int(user['id']) >> 22) % 6
    except (TypeError, ValueError):
        index = 0
    return f"{CDN_BASE}/embed/avatars/{index}.png"
