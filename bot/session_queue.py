# coding=utf-8
"""会话(服务器)自己的队列和数据。

以前所有代码直接用全局的 var.playlist;多服务器时每个会话一个队列。PlayerMixin 和 ChannelMixin
都继承这个基类,用 self.playlist 访问队列。

过渡期:没设置过(测试替身用 __new__ 构造)时回退到 var.playlist,set_playlist() 也同步一份到
var.playlist,单服务器的旧代码照常工作。

会话的设置(音量、播放模式、频道设置……)和封禁检查都按 guild_id 走 bot.store.GuildStore;
guild_id 连上 Discord 才知道(bind_guild),之前是 ''。store 没单独给就用全局的 var.store。
"""

import variables as var


class SessionQueue:
    is_pause = False
    #: 正暂停着的话,是谁停的:None = 有人手动暂停 / 停止,只有人能继续;其余是 bot 自己停的
    #: ('idle' 频道没人太久、'empty' when_nobody_in_channel、'voice' 语音断线、'exit' 进程要退出),
    #: 起因过去后自己继续。
    #: 只在 is_pause 为 True 时有意义,每次 pause() / stop() 都重新记
    pause_reason = None

    @property
    def playlist(self):
        playlist = self.__dict__.get('_playlist')
        return playlist if playlist is not None else var.playlist

    def set_playlist(self, playlist):
        """装上队列对象(启动、读这个服务器存的队列)。队列记住自己属于哪个会话。"""
        self._playlist = playlist
        if playlist is not None:
            playlist.session = self
        var.playlist = playlist

    def switch_mode(self, mode):
        """换播放模式并存下来。正在放的、暂停着的、正在准备的都接着来,不停、不换、不从头放。"""
        from bot import autopilot
        playlist = self.playlist
        with playlist.playlist_lock:  # 存也在锁里:同时换两次时,存下的就是最后生效的那个
            old = playlist.mode
            playlist.switch_mode(mode)
            self.save_setting('playback_mode', mode)
            # 从 Autopilot 换走(网页、/mode、面板按钮):vibe 和还没放的 Autopilot 挑的歌一起拿掉
            autopilot.mode_switched(self, old, mode)

    # ---- 服务器数据 ----

    @property
    def guild_id(self):
        return self.__dict__.get('_guild_id') or ''

    @property
    def store(self):
        store = self.__dict__.get('_store')
        return store if store is not None else var.store

    def bind_guild(self, guild_id, store=None):
        self._guild_id = str(guild_id) if guild_id else ''
        if store is not None:
            self._store = store

    def setting(self, key, default=None):
        store = self.store
        return default if store is None else store.get(self.guild_id, key, default)

    def save_setting(self, key, value):
        store = self.store
        if store is not None:
            store.set(self.guild_id, key, value)

    def has_rule(self, kind, value):
        """全局或本服务器的封禁 / 白名单里有没有 value。"""
        store = self.store
        return store is not None and store.has_rule(kind, value, self.guild_id)
