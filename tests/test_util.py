# coding=utf-8
"""Unit tests for the pure helpers in util.py (no network, no Discord)."""
import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import constants  # noqa: E402
import util  # noqa: E402


class TestGetBilibiliUrlFromInput:
    def test_bv_id_is_converted_to_av_url(self):
        # BV pages answer 412 to yt-dlp; the av form must come back.
        assert util.get_bilibili_url_from_input("BV1xx411c7mD") == \
            "https://www.bilibili.com/video/av2"

    def test_full_bv_link(self):
        url = util.get_bilibili_url_from_input(
            "https://www.bilibili.com/video/BV1xx411c7mD")
        assert url == "https://www.bilibili.com/video/av2"

    def test_av_id_passthrough(self):
        assert util.get_bilibili_url_from_input("av2") == \
            "https://www.bilibili.com/video/av2"

    def test_part_suffix_is_kept(self):
        url = util.get_bilibili_url_from_input("BV1xx411c7mD p3")
        assert url.startswith("https://www.bilibili.com/video/av2")
        assert "p=3" in url

    def test_garbage_returns_falsy(self):
        assert not util.get_bilibili_url_from_input("definitely not a video")


class TestGetUrlFromInput:
    def test_plain_url(self):
        assert util.get_url_from_input("https://example.com/song.mp3") == \
            "https://example.com/song.mp3"

    def test_href_html_from_mumble_chat(self):
        # Mumble chat wraps pasted links in an <a href="..."> tag.
        assert util.get_url_from_input(
            '<a href="https://example.com/x">https://example.com/x</a>') == \
            "https://example.com/x"

    def test_not_a_url(self):
        assert not util.get_url_from_input("hello world")


class TestSolveFilepath:
    def test_empty(self):
        assert util.solve_filepath("") == ""

    def test_absolute_posix(self):
        assert util.solve_filepath("/tmp/x.db") == "/tmp/x.db"

    def test_absolute_windows(self):
        # Regression: C:/... used to be treated as relative and prefixed
        # with the repo directory, breaking every Windows absolute path.
        if os.name == "nt":
            assert util.solve_filepath("C:/tmp/x.db") == "C:/tmp/x.db"

    def test_relative_is_anchored_to_repo(self):
        path = util.solve_filepath("configuration.default.ini")
        assert os.path.isfile(path)


class TestForLog:
    def test_line_breaks_and_control_characters_become_spaces(self):
        raw = 'a\r\nb\nc\rd\x00e\x1bf\x7fg\x85h' + chr(0x2028) + 'i' + chr(0x2029) + 'j\tk'
        assert util.for_log(raw) == 'a  b c d e f g h i j k'

    def test_plain_text_and_non_strings_unchanged(self):
        assert util.for_log('夜に駆ける / YOASOBI') == '夜に駆ける / YOASOBI'
        assert util.for_log(42) == '42'
        assert util.for_log({'a': 1}) == "{'a': 1}"


class TestHosts:
    def test_host_of(self):
        assert util.host_of('https://User@Open.Spotify.com:443/x?u=youtube.com') == 'open.spotify.com'
        for bad in ('youtube.com/watch', '', 'http://[bad'):
            assert util.host_of(bad) == ''

    def test_host_is_the_domain_or_a_real_subdomain(self):
        assert util.host_is('youtube.com', 'youtu.be', 'youtube.com')
        assert util.host_is('music.youtube.com', 'youtube.com')
        for host in ('', 'com', 'evilyoutube.com', 'youtube.com.evil.example', 'evil.example'):
            assert not util.host_is(host, 'youtube.com')


class TestPathInside:
    def test_plain_name_stays_in_base(self, tmp_path):
        assert util.path_inside(str(tmp_path), "abc123.jpg") == str(tmp_path / "abc123.jpg")

    def test_base_with_trailing_separator(self, tmp_path):
        assert util.path_inside(str(tmp_path) + os.sep, "a.json") == str(tmp_path / "a.json")

    @pytest.mark.parametrize("name", [
        "../secret", "../../etc/passwd", "a/../../x", "..", ".", "",
        "/etc/passwd", os.path.abspath(os.sep + "x"),
    ])
    def test_escapes_are_refused(self, tmp_path, name):
        assert util.path_inside(str(tmp_path / "base"), name) is None

    def test_sibling_with_same_prefix_is_refused(self, tmp_path):
        # /x/base 和 /x/base2:只比前缀字符串会放过
        assert util.path_inside(str(tmp_path / "base"), "../base2/f") is None

    def test_encoded_separator_is_just_a_name(self, tmp_path):
        # 不解码:..%2F 只是一个奇怪的文件名,仍在 base 里
        path = util.path_inside(str(tmp_path), "..%2Fetc%2Fpasswd")
        assert path == str(tmp_path / "..%2Fetc%2Fpasswd")


class TestVolumeHelper:
    def test_set_volume_roundtrip(self):
        h = util.VolumeHelper()
        h.set_volume(0.5)
        assert h.plain_volume_set == 0.5
        assert h.volume_set > 0


class TestCheckExtraConfig:
    @staticmethod
    def _configs(user_ini):
        import configparser
        default = configparser.ConfigParser(interpolation=None, allow_no_value=True)
        default.read(util.solve_filepath('configuration.default.ini'), encoding='utf-8')
        config = configparser.ConfigParser(interpolation=None, allow_no_value=True)
        config.read(util.solve_filepath('configuration.default.ini'), encoding='utf-8')
        config.read_string(user_ini)
        return config, default

    def test_default_config_is_clean(self):
        assert util.check_extra_config(*self._configs('')) == ([], [])

    def test_unknown_option_is_reported(self):
        extra, obsolete = util.check_extra_config(*self._configs('[bot]\nno_such_option = 1\n'))
        assert extra == [('bot', 'no_such_option')] and obsolete == []

    def test_removed_update_options_are_tolerated(self):
        # 旧配置文件里还留着上游的更新配置,不能因此拒绝启动
        extra, obsolete = util.check_extra_config(*self._configs(
            '[bot]\nauto_check_update = True\ntarget_version = stable\npip3_path = venv/bin/pip\n'))
        assert extra == []
        assert sorted(obsolete) == [('bot', 'auto_check_update'), ('bot', 'pip3_path'),
                                    ('bot', 'target_version')]

    def test_removed_announcement_option_is_tolerated(self):
        extra, obsolete = util.check_extra_config(*self._configs('[bot]\nannounce_current_music = True\n'))
        assert extra == [] and obsolete == [('bot', 'announce_current_music')]

    def test_removed_upload_options_are_tolerated(self):
        extra, obsolete = util.check_extra_config(*self._configs(
            '[webinterface]\nupload_enabled = True\nmax_upload_file_size = 4G\n'
            'upload_extract_audio = True\nuploaders =\n'))
        assert extra == []
        assert sorted(obsolete) == [('webinterface', 'max_upload_file_size'), ('webinterface', 'upload_enabled'),
                                    ('webinterface', 'upload_extract_audio'), ('webinterface', 'uploaders')]


class TestUpgradeExtractors:
    @pytest.fixture(autouse=True)
    def _english(self):
        constants.load_lang('en_US')

    @staticmethod
    def _fake_run(returncode=0, stdout='', stderr=''):
        calls = []

        def run(cmd, **kwargs):
            import subprocess
            calls.append(cmd)
            return subprocess.CompletedProcess(cmd, returncode, stdout, stderr)
        return run, calls

    def test_uses_own_interpreter_pip(self, monkeypatch):
        run, calls = self._fake_run(stdout='Successfully installed yt-dlp-2026.10.1\n')
        monkeypatch.setattr(util.sp, 'run', run)
        msg = util.upgrade_extractors()
        assert calls == [[sys.executable, '-m', 'pip', 'install', '--upgrade', 'yt-dlp', 'spotdl']]
        assert 'yt-dlp-2026.10.1' in msg and 'Restart' in msg

    def test_already_up_to_date(self, monkeypatch):
        run, _ = self._fake_run(stdout='Requirement already satisfied: yt-dlp\n')
        monkeypatch.setattr(util.sp, 'run', run)
        assert 'up to date' in util.upgrade_extractors()

    def test_pip_failure_is_reported_not_raised(self, monkeypatch):
        run, _ = self._fake_run(returncode=1, stderr='boom')
        monkeypatch.setattr(util.sp, 'run', run)
        assert 'failed' in util.upgrade_extractors().lower()
