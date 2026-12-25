"""用 Claude 的几处功能共用的:有没有密钥、建客户端、把 SDK 的错误分成"过会儿再试"和"别再试了"。

环境变量 ANTHROPIC_API_KEY 有值才启用。
"""

import os


class Unavailable(Exception):
    """这次没问成,过一会儿再试。permanent:密钥不对之类,重启前不再试。"""

    def __init__(self, message, permanent=False):
        super().__init__(message)
        self.permanent = permanent


def enabled():
    return bool(os.environ.get('ANTHROPIC_API_KEY', '').strip())


def client(timeout):
    import anthropic
    return anthropic.Anthropic(api_key=os.environ['ANTHROPIC_API_KEY'].strip(), timeout=timeout)


def unavailable(error):
    """SDK 抛的异常 -> Unavailable;不是 SDK 的异常返回 None(调用方照常抛出)。"""
    import anthropic
    if isinstance(error, (anthropic.AuthenticationError, anthropic.PermissionDeniedError,
                          anthropic.BadRequestError, anthropic.NotFoundError)):
        return Unavailable(f"{type(error).__name__}: {error.message}", permanent=True)
    if isinstance(error, anthropic.APIError):  # 限流、服务端错误、连不上
        return Unavailable(type(error).__name__)
    return None
