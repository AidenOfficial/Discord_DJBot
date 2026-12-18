"""Text that people type into the bot (song name corrections): the one place that cleans it.

Every entry point that accepts a typed name calls clean(). It stores what the person meant,
not what a stranger could smuggle in:

- only str is accepted (JSON numbers, lists, objects, null, booleans are refused, not converted);
- NFC, so the same visible text is stored the same way. Not NFKC: full-width letters, kana and
  CJK stay exactly as typed; comparison keys (key()) fold those instead;
- every run of Unicode whitespace (newlines, tabs, U+2028/2029 ...) becomes one space, so a
  name can never break a log line, a chat message or a Discord status into two;
- control, format (zero-width, bidi overrides like U+202E), surrogate, private-use and
  unassigned code points are dropped: they render as nothing or as something else than the
  stored text says;
- at most MAX_MARKS combining marks in a row ("zalgo" text draws over the lines around it);
- trimmed, then the length is checked in code points. Too long or an empty title is refused,
  never cut silently: a cut name is a different name than the one the person approved.

Escaping for HTML / Discord / SQL is NOT done here: the text is stored as typed and each sink
escapes for itself (bot/discord_format.py, Vue text nodes, SQL parameters).
"""

import re
import unicodedata

from media.artist_rules import MAX_NAME_CHARS

# The artist limit is the artist shelf's own: a longer name would be accepted here and then
# silently left off the shelf (and Auto Autopilot's taste list) by artist_rules.
LIMITS = {'title': 120, 'artist': MAX_NAME_CHARS}
#: fields that may be left empty
OPTIONAL = frozenset({'artist'})
MAX_MARKS = 2

_DROPPED = frozenset({'Cc', 'Cf', 'Cs', 'Co', 'Cn'})
# str.isspace() is Unicode-aware (includes U+2028, U+3000 ...), \s on str patterns follows it
_SPACES = re.compile(r'\s+')


class Invalid(ValueError):
    """reason: 'not_text' | 'empty' | 'too_long'."""

    def __init__(self, field, reason):
        super().__init__(f"{field}: {reason}")
        self.field = field
        self.reason = reason


def _visible(text):
    out = []
    marks = 0
    for char in text:
        category = unicodedata.category(char)
        if category in _DROPPED:
            continue
        if category.startswith('M'):
            marks += 1
            if marks > MAX_MARKS:
                continue
        else:
            marks = 0
        out.append(char)
    return ''.join(out)


def clean(value, field):
    """The stored form of a typed value for field ('title' / 'artist'). Raises Invalid."""
    limit = LIMITS[field]
    if not isinstance(value, str):
        raise Invalid(field, 'not_text')
    text = unicodedata.normalize('NFC', value)
    # whitespace first: tabs and newlines are control characters and would otherwise glue words
    text = _SPACES.sub(' ', text)
    text = _visible(text)
    # dropping an invisible character between two spaces leaves two spaces
    text = _SPACES.sub(' ', text).strip()
    if not text and field not in OPTIONAL:
        raise Invalid(field, 'empty')
    if len(text) > limit:
        raise Invalid(field, 'too_long')
    return text


def key(text):
    """Comparison key: NFKC + casefold (full-width "ＡＢＣ" matches "abc"). Never stored as the name."""
    return unicodedata.normalize('NFKC', text or '').casefold()
