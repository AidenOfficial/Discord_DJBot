// 歌的 ⋯ 菜单里的"歌名不对？":翻出来一页,写着 bot 认成了什么、视频原来叫什么,在这一页里改。
// 每一步都能撤回,所以不问"确定吗";做完一件事,这一页原地刷新,撤回的那一项就在刚才点的位置。
import { fetchSongName, postSongName, SongNameError, type SongName, type SongNameAction } from '../api'
import { t } from '../i18n'
import type { Key } from '../i18n/en'
import { announce } from './useAnnounce'
import type { MenuContent, MenuForm, MenuItem, MenuLine, MenuPage } from './useMenu'
import { useStatus } from './useStatus'

/** 改完之后叫:曲库那一行原地换字 */
export type NameChanged = (name: SongName) => void

const DONE: Record<SongNameAction['action'], Key> = {
  raw: 'name.doneRaw', manual: 'name.doneManual', undo: 'name.doneUndo', split: 'name.doneSplit',
}

export const songLabel = (title: string, artist: string) =>
  (artist ? t('name.song', { title, artist }) : t('name.songOnly', { title }))

export function useSongName() {
  const { run } = useStatus()

  /** 服务器的拒绝换成一句人话;field 是表单里该标红的那一格 */
  function explain(e: unknown, limits?: SongName['limits']): { error: string; field?: number } {
    if (!(e instanceof SongNameError)) return { error: t('common.failed') }
    const { status, problem } = e
    if (status === 400 && problem.error === 'name_invalid') {
      const field = problem.field === 'artist' ? 1 : 0
      if (problem.reason === 'empty') return { error: t('name.empty'), field }
      if (problem.reason === 'too_long') return { error: t('name.tooLong', { n: limits?.[problem.field ?? 'title'] ?? '' }), field }
      return { error: t('name.notText'), field }
    }
    if (status === 429) {
      const s = Math.ceil(problem.retry_after ?? 0)
      if (!s) return { error: t('common.failed') }
      return { error: s >= 90 ? t('name.slowMin', { n: Math.ceil(s / 60) }) : t('name.slow', { n: s }) }
    }
    // login_required:Guest(403)或登录过期(401);别的 403 是服务器那边的拒绝(不是成员、被封……)
    if (problem.error === 'login_required') return { error: t('name.needLogin') }
    if (status === 403) return { error: t('name.forbidden') }
    if (status === 404) return { error: t('name.gone') }
    if (status === 409) return { error: t('name.changed') }
    return { error: t('common.failed') }
  }

  /** 一首歌这一次打开的菜单:now 是最新知道的样子,每一页都按它画 */
  function session(id: string, first: SongName, changed?: NameChanged) {
    let now = first

    async function send(body: SongNameAction): Promise<void> {
      await run(async (tag) => {
        const rv = await postSongName(id, body, tag)
        now = rv.name
        return rv.status
      })
      changed?.(now)
      announce(t(DONE[body.action]))
    }
    /** 别人刚改过(409):重新读一次再画 */
    async function reread() {
      try {
        now = await fetchSongName(id)
        changed?.(now)
      } catch { /* 留着手上那份 */ }
    }
    async function act(body: SongNameAction, draw: (error?: string) => MenuPage): Promise<MenuContent> {
      try {
        await send(body)
        return { ...draw(), refresh: true }
      } catch (e) {
        if (e instanceof SongNameError && e.status === 409) await reread()
        return { ...draw(explain(e).error), refresh: true }
      }
    }

    function main(error?: string): MenuPage {
      const n = now
      const by = n.fix?.by ? t(n.fix.kind === 'manual' ? 'name.byManual' : 'name.byRaw', { name: n.fix.by }) : ''
      const r = n.recognised
      const thinks = r ? songLabel(r.title, r.artist) : ''
      const about: MenuLine[] = [
        { kind: 'head', line: n.shown.title, sub: [n.shown.artist, by].filter(Boolean).join(t('common.comma')) },
        { kind: 'info', label: t('name.botThinks'), line: !r ? t('name.unknown') : r.level === 'guess' ? t('name.guess', { song: thinks }) : thinks },
        { kind: 'info', label: t('name.rawTitle'), line: n.raw_title },
      ]
      if (n.same_as) about.push({ kind: 'note', line: t('name.countsAs', { name: t('name.songOnly', { title: n.same_as.name }) }) })
      // 刚分开:这一行换成一句话,不直接消失,下面的按钮不往上跳
      else if (first.same_as) about.push({ kind: 'note', line: t('name.nowOwn') })
      const again = () => main()
      if (!n.can_edit) return { about, rows: [{ kind: 'note', line: t('name.needLogin') }], again }
      const notThis: MenuItem = { label: t('name.notThis'), icon: 'ban', run: () => act({ action: 'raw' }, main) }
      // "不是这首歌"和"让 bot 重新认"占同一个位置:点完一个,撤回的那个就在指针底下。
      // 做完会消失的(单飞、合并列表)放在最后,前面的不挪
      const rows: MenuItem[] = [
        n.fix ? { label: t('name.undo'), icon: 'rotate-left', run: () => act({ action: 'undo' }, main) } : notThis,
        { label: t('name.typeIt'), icon: 'keyboard', run: () => form() },
      ]
      if (n.fix?.kind === 'manual') rows.push(notThis)
      if (n.same_as) rows.push({ label: t('name.keepOwn'), icon: 'scissors', run: () => act({ action: 'split' }, main) })
      if (n.merged.length) rows.push({ label: t('name.merged'), icon: 'layer-group', note: String(n.merged.length), run: () => merged() })
      return { about, rows, error, again }
    }

    function form(): MenuForm {
      const n = now
      return {
        label: t('name.form'),
        submitLabel: t('common.save'),
        backLabel: t('name.back'),
        // 输入框不设 maxlength:粘贴进去的长名字会被浏览器悄悄截掉、截过的名字照样存下。
        // 超长在这里先拦(按码位数,和 media/user_text.clean 一样),不白占改名次数
        fields: [
          { label: t('name.fieldTitle'), value: n.shown.title },
          { label: t('name.fieldArtist'), value: n.shown.artist },
        ],
        submit: async ([title = '', artist = '']) => {
          if (!title) return { error: t('name.empty'), field: 0 }
          const over = [title, artist].findIndex((v, i) =>
            [...v.replace(/\s+/gu, ' ')].length > (i ? n.limits.artist : n.limits.title))
          if (over >= 0) return { error: t('name.tooLong', { n: over ? n.limits.artist : n.limits.title }), field: over }
          try {
            await send({ action: 'manual', title, artist })
            return main()
          } catch (e) {
            if (e instanceof SongNameError && e.status === 409) await reread()
            return explain(e, n.limits)
          }
        },
      }
    }

    /** 合并进来的视频。单飞了的留在原位改成一行字,下面那些不会挪上来 */
    function merged(list = now.merged, gone = new Set<string>(), error?: string): MenuPage {
      return {
        about: [{ kind: 'note', line: t('name.mergedHint') }],
        rows: list.map((m): MenuItem | MenuLine => (gone.has(m.id)
          ? { kind: 'done', line: m.raw_title, sub: t('name.splitDone') }
          : {
              label: m.raw_title,
              icon: 'scissors',
              run: () => act({ action: 'split', other: m.id }, (e) => merged(list, e ? gone : new Set([...gone, m.id]), e)),
            })),
        error,
      }
    }

    return main
  }

  /** 菜单里的那一项。点了才去问服务器;问的时候那一行亮着 */
  function nameItem(id: string, changed?: NameChanged): MenuItem {
    const open = async (): Promise<MenuContent> => {
      try {
        return session(id, await fetchSongName(id), changed)()
      } catch (e) {
        const { error } = explain(e)
        return {
          about: [],
          rows: [{ label: t('common.retry'), icon: 'rotate-right', run: async () => ({ ...(await open()), refresh: true }) }],
          error: error === t('common.failed') ? t('name.loadFailed') : error,
        }
      }
    }
    return { label: t('name.open'), icon: 'pen', run: open }
  }

  return { nameItem }
}
