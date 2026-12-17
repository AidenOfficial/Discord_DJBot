// 深浅色。theme-init.js 在首帧前已经按存储设好了 data-theme;之后的切换由这里负责。
// iOS 的 Activity 里没存主题时 theme-init.js 会设 data-theme-default=dark,"跟随系统"就是深色。
import { computed, ref } from 'vue'
import { getItem, removeItem, setItem } from '../storage'

export type Theme = 'light' | 'dark' | 'auto'
type Scheme = 'light' | 'dark'

const root = document.documentElement
const sysQuery = window.matchMedia('(prefers-color-scheme: dark)')
const sysDark = ref(sysQuery.matches)
sysQuery.addEventListener('change', (e) => { sysDark.value = e.matches })

const parse = (s: string | null): Theme => (s === 'light' || s === 'dark' ? s : 'auto')
const theme = ref<Theme>(parse(getItem('theme')))
const systemScheme = computed<Scheme>(() =>
  root.getAttribute('data-theme-default') === 'dark' || sysDark.value ? 'dark' : 'light')
/** 现在看到的是哪一种 */
const scheme = computed<Scheme>(() => (theme.value === 'auto' ? systemScheme.value : theme.value))

function apply(next: Theme) {
  theme.value = next
  if (next === 'auto') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', next)
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content',
    next === 'auto' ? (root.hasAttribute('data-theme-default') ? 'dark' : 'light dark') : next)
}
apply(theme.value)

// 另一个标签页改了主题
window.addEventListener('storage', (e) => { if (e.key === 'theme') apply(parse(e.newValue)) })

function setTheme(next: Theme) {
  apply(next)
  // 存不了(iframe 里站点数据被拦)也照样生效,只是不记住
  if (next === 'auto') removeItem('theme')
  else setItem('theme', next)
}

/** 换成和现在看到的相反的;和系统一致时就是回到"跟随系统" */
function toggleTheme() {
  const target: Scheme = scheme.value === 'dark' ? 'light' : 'dark'
  setTheme(target === systemScheme.value ? 'auto' : target)
}

export function useTheme() {
  return { theme, scheme, setTheme, toggleTheme }
}
