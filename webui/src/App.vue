<script setup lang="ts">
// 外壳:左边正在放的歌,顶上(手机在底部)的页签,中间是当前这一页。网页和 Discord Activity 是同一个。
import {
  computed, defineAsyncComponent, markRaw, nextTick, onMounted, provide, ref, shallowReactive, watch, type Component,
} from 'vue'
import AppMenu from './components/AppMenu.vue'
import LyricsPage from './components/LyricsPage.vue'
import MiniPlayer from './components/MiniPlayer.vue'
import PlayerSide from './components/PlayerSide.vue'
import SchedulePage from './components/SchedulePage.vue'
import SongNotices from './components/SongNotices.vue'
import ViewLoadError, { RETRY_VIEW } from './components/ViewLoadError.vue'
import WhoAsked from './components/WhoAsked.vue'
import { embedded } from './activity'
import { useAccount } from './composables/useAccount'
import { useGuilds } from './composables/useGuilds'
import { useMe } from './composables/useMe'
import { openMenu, type MenuItem } from './composables/useMenu'
import { settingsTab } from './composables/useSettingsTab'
import { useStatus } from './composables/useStatus'
import { useTheme } from './composables/useTheme'
import { toastOn, toastText } from './composables/useToast'
import { locale, t } from './i18n'
import type { Key } from './i18n/en'
import { useMotion } from './motion/useMotion'

// 播放队列之外的页面按需加载
const loaders = {
  search: () => import('./components/SearchPage.vue'),
  library: () => import('./components/LibraryPage.vue'),
  lists: () => import('./components/PlaylistsPage.vue'),
  stats: () => import('./components/StatsPage.vue'),
  cache: () => import('./components/CachePage.vue'),
  logs: () => import('./components/LogsPage.vue'),
  settings: () => import('./components/SettingsPage.vue'),
}
type LazyView = keyof typeof loaders
type View = 'now' | LazyView
const LABEL: Record<View, Key> = {
  now: 'nav.now', search: 'nav.search', library: 'nav.library', lists: 'nav.lists', stats: 'nav.stats',
  cache: 'nav.cache', logs: 'nav.logs', settings: 'nav.settings',
}
const TABS: { view: View; icon: string }[] = [
  { view: 'now', icon: 'list-ul' }, { view: 'search', icon: 'magnifying-glass' },
  { view: 'library', icon: 'music' }, { view: 'lists', icon: 'compact-disc' },
]

// 页面代码加载失败(断网、刚重新部署旧文件没了):先悄悄重试一次,还不行就显示
// ViewLoadError,它的"重试"会重建这个组件,让浏览器再请求一次
function lazyView(name: LazyView): Component {
  return defineAsyncComponent({
    loader: loaders[name],
    errorComponent: ViewLoadError,
    onError(_err, retry, fail, attempts) {
      if (attempts <= 1) setTimeout(retry, 1000)
      else fail()
    },
  })
}
const pages = shallowReactive({} as Record<LazyView, Component>)
for (const name of Object.keys(loaders) as LazyView[]) pages[name] = lazyView(name)
// 空闲时把其它页面的代码先取好并直接换上:切过去那一刻内容就在,换页动画不会翻进来一张空页
function prefetchPages() {
  const run = () => {
    for (const name of Object.keys(loaders) as LazyView[]) {
      loaders[name]().then((m) => { if (view.value !== name) pages[name] = markRaw(m.default) }, () => { /* 切过去时会再试 */ })
    }
  }
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 })
  else setTimeout(run, 1500)
}
onMounted(prefetchPages)

const { status, error } = useStatus()
const { me } = useMe()
const { guilds, currentGuild, noAccess, selectGuild } = useGuilds()
const { scheme, toggleTheme } = useTheme()
const { signedIn, loginHref } = useAccount()
const current = computed(() => status.value?.current ?? null)

// ---- 现在是哪一页 ----
const view = ref<View>('now')
const mainEl = ref<HTMLElement | null>(null)
/** 点的那个控件会跟着旧页面消失时用:焦点先放到新页面开头,别掉回 body。tabindex 只临时加 */
function focusMain() {
  const el = mainEl.value
  if (!el) return
  el.tabIndex = -1
  el.addEventListener('blur', () => el.removeAttribute('tabindex'), { once: true })
  el.focus({ preventScroll: true })
}
async function go(next: View) {
  view.value = next
  await nextTick()
  const on = document.activeElement
  if (!on || on === document.body) focusMain()
}
provide(RETRY_VIEW, () => {
  if (view.value === 'now') return
  focusMain()
  pages[view.value] = lazyView(view.value)
})

// 缓存、日志只给能用的人(后端同一个判断)
const moreViews = computed<{ view: View; icon: string }[]>(() => [
  { view: 'stats', icon: 'chart-simple' },
  ...(me.value?.can_manage_cache ? [{ view: 'cache' as const, icon: 'floppy-disk' }] : []),
  ...(me.value?.can_view_logs ? [{ view: 'logs' as const, icon: 'file-lines' }] : []),
  { view: 'settings', icon: 'gear' },
])
const inTabs = computed(() => TABS.some((x) => x.view === view.value))
watch(moreViews, (list) => {
  if (!inTabs.value && !list.some((x) => x.view === view.value)) view.value = 'now'
})

const guildItems = (): MenuItem[] => guilds.value.map((g) => ({
  label: g.name, checked: g.id === currentGuild.value?.id, run: () => selectGuild(g.id),
}))
// Activity 里服务器固定是打开它的那个
const manyGuilds = computed(() => !embedded && guilds.value.length > 1)
const phone = matchMedia('(max-width: 719px)')
function openMore(e: MouseEvent) {
  openMenu(e, [
    ...moreViews.value.map((x): MenuItem => ({ label: t(LABEL[x.view]), icon: x.icon, run: () => { void go(x.view) } })),
    // 宽屏时顶上有单独的按钮
    ...(manyGuilds.value && phone.matches ? [{ label: t('guild.switch'), icon: 'server', run: guildItems }] : []),
    {
      label: t(scheme.value === 'dark' ? 'theme.toLight' : 'theme.toDark'),
      icon: scheme.value === 'dark' ? 'sun' : 'moon',
      run: toggleTheme,
    },
  ])
}
function openAccount() {
  settingsTab.value = 'me'
  void go('settings')
}

// ---- 歌词:在播放队列那一页里打开 ----
const lyricsOpen = ref(false)
const hasLyrics = computed(() => !!current.value?.lyrics && current.value.lyrics !== 'off')
const showLyrics = computed(() => view.value === 'now' && lyricsOpen.value && hasLyrics.value)
function toggleLyrics() {
  lyricsOpen.value = !showLyrics.value
  if (lyricsOpen.value) void go('now')
}

const appEl = ref<HTMLElement | null>(null)
/** 中间那一块的 key:换了就是换页 */
const page = computed(() => (showLyrics.value ? 'lyrics' : view.value))
useMotion(appEl, () => page.value)

watch([view, locale], () => {
  document.title = `${t(LABEL[view.value])} · DJ Bot`
}, { immediate: true })
</script>

<template>
  <div ref="appEl" class="app" :class="{ 'on-now': view === 'now', idle: !current }">
    <MiniPlayer />
    <PlayerSide v-if="current" :current="current" :lyrics-open="showLyrics" @lyrics="toggleLyrics" />
    <header class="head">
      <nav class="tabs" :aria-label="t('nav.pages')">
        <button
          v-for="x in TABS"
          :key="x.view"
          type="button"
          :aria-current="view === x.view ? 'page' : undefined"
          @click="go(x.view)"
        ><Icon class="ic" :icon="x.icon" /><span>{{ t(LABEL[x.view]) }}</span></button>
        <button type="button" :aria-current="inTabs ? undefined : 'page'" aria-haspopup="menu" @click="openMore">
          <Icon class="ic" icon="bars" /><span>{{ t('nav.more') }}</span>
        </button>
      </nav>
      <div class="head-end">
        <span v-if="status?.voice_channel" class="ch">{{ status.voice_channel.name }}</span>
        <button
          v-if="manyGuilds && currentGuild"
          type="button"
          class="head-btn"
          :title="t('guild.switch')"
          :aria-label="`${t('guild.switch')}: ${currentGuild.name}`"
          aria-haspopup="menu"
          @click="openMenu($event, guildItems(), t('guild.switch'))"
        ><span>{{ currentGuild.name }}</span><Icon icon="angle-down" /></button>
        <button v-if="signedIn" type="button" class="head-btn" :title="t('me.title')" @click="openAccount">
          <WhoAsked :name="me!.display_name" :avatar="me!.discord_avatar" />
        </button>
        <a v-else-if="loginHref" class="btn" :href="loginHref">{{ t('me.loginDiscord') }}</a>
      </div>
    </header>
    <div class="alerts">
      <div v-if="error" class="alert">
        <Icon icon="triangle-exclamation" />
        <div>{{ t('np.unreachable') }}</div>
      </div>
      <div v-if="noAccess" class="alert">
        <Icon icon="lock" />
        <div>
          <p><b>{{ t('guild.noAccessTitle') }}</b></p>
          <p class="hint">{{ t('guild.noAccessHint') }}</p>
        </div>
        <a v-if="loginHref" class="btn btn-main" :href="loginHref">{{ t('me.loginDiscord') }}</a>
      </div>
      <div v-else-if="view === 'now' && status && !status.voice_channel" class="alert">
        <Icon icon="volume-xmark" />
        <div>{{ t('np.notInVoice') }}</div>
      </div>
      <SongNotices />
    </div>
    <main :key="page" ref="mainEl" class="main">
      <template v-if="view === 'now'">
        <LyricsPage v-if="showLyrics" :current="current!" @close="lyricsOpen = false" />
        <SchedulePage v-else-if="!noAccess" @search="go('search')" />
      </template>
      <component :is="pages[view]" v-else />
    </main>
  </div>
  <AppMenu />
  <!-- 读屏由 toast() 里的 announce() 念 -->
  <div class="toast" :class="{ on: toastOn }" aria-hidden="true">{{ toastText }}</div>
</template>
