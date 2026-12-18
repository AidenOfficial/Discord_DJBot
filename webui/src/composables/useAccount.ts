// 登录状态和登录入口(顶上、设置页、没有权限的提醒都要用)
import { computed } from 'vue'
import { embedded } from '../activity'
import { DISCORD_LOGIN_URL, logout } from '../api'
import { useMe } from './useMe'

async function signOut() {
  try {
    await logout()
  } catch { /* 会话可能已经没了,照样去退出页 */ }
  // 退出页不会自动跳回 Discord(门禁模式下直接刷新会被 prompt=none 立刻登录回来)
  location.href = '../auth/logout'
}

export function useAccount() {
  const { me } = useMe()
  const signedIn = computed(() => !!me.value?.identity)
  const viaDiscord = computed(() => me.value?.source === 'discord')
  /** 配置了 Discord 登录、现在不是用 Discord 登录的才有;登录完回到当前页面 */
  const loginHref = computed(() => (!embedded && me.value?.discord_login_available && !viaDiscord.value
    ? `${DISCORD_LOGIN_URL}?next=${encodeURIComponent(location.pathname + location.search)}`
    : ''))
  /** Activity 里登录跟着 Discord,关掉 Activity 就退出,没有退出按钮 */
  const canSignOut = computed(() => viaDiscord.value && !embedded)
  return { me, signedIn, loginHref, canSignOut, signOut }
}
