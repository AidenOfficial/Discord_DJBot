// 一首歌的菜单里到处都有的两项:喜欢、加入歌单。歌单那一项点开换成歌单列表和"新建歌单…"。
import { addToPlaylist, createPlaylist, type PlaylistSource } from '../api'
import { t } from '../i18n'
import { useFavorites } from './useFavorites'
import { useMe } from './useMe'
import type { MenuContent, MenuItem } from './useMenu'
import { toast } from './useToast'

export function useSongMenu() {
  const { me, playlists, reloadPlaylists } = useMe()
  const { favoriteIds, toggleFavorite, reloadFavorites } = useFavorites()

  async function toggleFav(itemId: string, source: PlaylistSource) {
    const want = !favoriteIds.value.has(itemId)
    if (await toggleFavorite(itemId, source)) toast(t(want ? 'fav.added' : 'fav.removed'))
    else toast(t('fav.failed'), { error: true })
  }

  async function addTo(id: number, name: string, source: PlaylistSource) {
    try {
      const rv = await addToPlaylist(id, source)
      toast(t(rv.added ? 'atp.added' : 'atp.already', { name }))
      if (rv.added) void reloadFavorites() // 可能刚好加进了"我喜欢的音乐"
      void reloadPlaylists()
    } catch {
      toast(t('atp.failed'), { error: true })
    }
  }

  async function createAndAdd(name: string, source: PlaylistSource) {
    let id: number
    try {
      id = (await createPlaylist(name)).id
    } catch {
      toast(t('atp.createFailed'), { error: true })
      return
    }
    await addTo(id, name, source)
  }

  function playlistMenu(source: PlaylistSource): MenuContent {
    return [
      ...playlists.value.map((p): MenuItem => {
        const name = p.favorites ? t('fav.name') : p.name
        return {
          label: name,
          icon: p.favorites ? 'heart' : 'list-ul',
          note: String(p.count),
          run: () => { void addTo(p.id, name, source) },
        }
      }),
      {
        label: t('atp.new'),
        icon: 'plus',
        // 不等服务器:菜单先关,结果用提示条说
        run: () => ({ label: t('atp.name'), submitLabel: t('atp.add'), submit: ([name]) => { void createAndAdd(name!, source) } }),
      },
    ]
  }

  /** "加入歌单":没登录的人没有歌单,不出现 */
  function addItem(source: PlaylistSource, label = t('atp.header')): MenuItem[] {
    if (!me.value?.can_have_playlists) return []
    return [{ label, icon: 'list-ul', run: () => playlistMenu(source) }]
  }

  function songItems(itemId: string, fav: PlaylistSource, add: PlaylistSource = fav): MenuItem[] {
    if (!me.value?.can_have_playlists) return []
    const on = favoriteIds.value.has(itemId)
    return [
      {
        label: t(on ? 'fav.remove' : 'fav.add'),
        icon: on ? 'heart' : ['far', 'heart'],
        run: () => { void toggleFav(itemId, fav) },
      },
      ...addItem(add),
    ]
  }

  return { me, favoriteIds, songItems, addItem, toggleFav }
}
