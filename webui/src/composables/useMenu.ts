// 全站共用的弹出菜单:任何按钮 openMenu(事件, 项目) 就行,菜单本身是 App 里的一个 AppMenu。
// 点一项:run() 返回 undefined 就关掉菜单;返回另一组内容就换成那一组(选歌单、选服务器)。
// 要关菜单的项不能等服务器:菜单当场关,结果和失败由页面和提示来说。只有"下一页要先问服务器"能等,
// 等完一定换成那一页(类型上写不出 Promise<void>,也就写不出"等完再关")。
// Esc 回上一组,没有上一组才关。
import { shallowRef } from 'vue'

export interface MenuItem {
  label: string
  icon?: string | [string, string]
  /** 右边的小字(歌单里有几首) */
  note?: string
  danger?: boolean
  /** 单选项:现在选中的是它 */
  checked?: boolean
  run: () => MenuContent | void | Promise<MenuContent>
}

/** 一行只给人看的字(不能点)。label 是上面那行小字,sub 是下面那行 */
export interface MenuLine {
  line: string
  label?: string
  sub?: string
  /** head:最上面的大字;info:小字标签 + 内容;note:一段说明;oops:出错了;done:做完了 */
  kind?: 'head' | 'info' | 'note' | 'oops' | 'done'
}
export const isLine = (x: MenuItem | MenuLine): x is MenuLine => !('run' in x)

/** 有说明文字的一页:about 在最上面,rows 里可以夹着几行字 */
export interface MenuPage {
  about: MenuLine[]
  rows: (MenuItem | MenuLine)[]
  /** 在最底下,不挤动上面的行 */
  error?: string
  /** 同一页刷新了(做完一件事):Esc 不会回到刷新前的样子 */
  refresh?: boolean
  /** 从下一层退回来时重新画一遍(下一层里改了东西) */
  again?: () => MenuContent
}

/** 表单里的一个输入框 */
export interface MenuField { label: string; value?: string; max?: number }
/** 提交后:没有返回就关菜单;返回内容就回到上一页并换成它;返回 error 就留在表单上。
 * 等服务器的提交只能回一页或一个错误,和 MenuItem.run 一样写不出"等完再关" */
export type MenuSubmit = void | MenuContent | MenuProblem
export interface MenuProblem { error: string; field?: number }
/** 菜单里的表单。没有 fields 时是一个空的、不带标签的输入框(新建歌单) */
export interface MenuForm {
  label: string
  submitLabel: string
  fields?: MenuField[]
  /** 回上一页的按钮(手机上没有 Esc) */
  backLabel?: string
  submit: (values: string[]) => MenuSubmit | Promise<MenuContent | MenuProblem>
}
export type MenuContent = MenuItem[] | MenuForm | MenuPage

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
