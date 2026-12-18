// 全站共用的弹出菜单:任何按钮 openMenu(事件, 项目) 就行,菜单本身是 App 里的一个 AppMenu。
// 点一项:run() 返回 undefined 就关掉菜单;返回另一组内容就换成那一组(选歌单、选服务器)。
// run() 不能等服务器:菜单当场关,结果和失败由页面和提示来说(类型上就写不出 Promise)。
import { shallowRef } from 'vue'

export interface MenuItem {
  label: string
  icon?: string | [string, string]
  /** 右边的小字(歌单里有几首) */
  note?: string
  danger?: boolean
  /** 单选项:现在选中的是它 */
  checked?: boolean
  run: () => MenuContent | void
}
/** 菜单里的一个输入框(新建歌单) */
export interface MenuForm { label: string; submitLabel: string; submit: (text: string) => void | Promise<void> }
export type MenuContent = MenuItem[] | MenuForm

export interface MenuRequest { anchor: HTMLElement; content: MenuContent; label: string; byKey: boolean }

export const menuRequest = shallowRef<MenuRequest | null>(null)

/** e 是按钮的 click:键盘打开的直接把焦点放进第一项 */
export function openMenu(e: MouseEvent, content: MenuContent, label?: string) {
  const anchor = e.currentTarget as HTMLElement
  menuRequest.value = {
    anchor,
    content,
    label: label ?? (anchor.getAttribute('aria-label') || anchor.textContent?.trim() || ''),
    byKey: e.detail === 0,
  }
}
