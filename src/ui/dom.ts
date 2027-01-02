import {keyName} from '../game/settings'

type Child = Node | string | null | false | undefined
type Props<K extends keyof HTMLElementTagNameMap> = Partial<Omit<HTMLElementTagNameMap[K], 'style'>> & {style?: string}

/** 建立元素；文字一律走 textContent，玩家輸入不會變成 HTML。 */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props<K> = {}, ...children: Child[]) {
  const el = document.createElement(tag)
  const {style, ...rest} = props
  Object.assign(el, rest)
  if (style) el.style.cssText = style
  el.append(...children.filter((c): c is Node | string => !!c))
  return el
}

export const ui = () => document.getElementById('ui')!

/** 疊在畫面上的視窗，按 Esc 或關閉鈕收起 */
export function modal(title: string, body: Node, onClose?: () => void) {
  const close = () => {
    removeEventListener('keydown', esc)
    root.remove()
    onClose?.()
  }
  // 疊了好幾層時，一次只收最上面那個
  const esc = (e: KeyboardEvent) => e.code === 'Escape' && root === [...document.querySelectorAll('.modal')].pop() && close()
  const root = h('div', {className: 'modal'},
    h('div', {className: 'panel'},
      h('header', {}, h('h2', {textContent: title}), h('button', {textContent: '關閉', onclick: close})),
      body))
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-label', title)
  addEventListener('keydown', esc)
  ui().append(root)
  root.querySelector('button')!.focus()
  return close
}

/** 做了就收不回來的事先問一次；預設停在安全的選項 */
export function confirmBox(title: string, lines: string[], yes: string, onYes: () => void) {
  const stay = h('button', {textContent: '留下來', onclick: () => close()})
  const close = modal(title, h('div', {className: 'form'},
    ...lines.map(textContent => h('p', {textContent})),
    h('div', {className: 'bar end'}, stay, h('button', {className: 'primary', textContent: yes, onclick: () => {
      close()
      onYes()
    }}))))
  stay.focus()
  return close
}

/** 可捲動的區塊；key 說明裡面是什麼，內容換了就不沿用捲動位置 */
export function scroller<T extends HTMLElement>(el: T, key: string): T {
  el.classList.add('scroll')
  el.dataset.key = key
  return el
}

/** 重畫前後保留捲動位置；第一次出現的區塊捲到選取的項目 */
export function keepScroll(root: Element, redraw: () => void) {
  const areas = () => [...root.querySelectorAll<HTMLElement>('.scroll')]
  const at = new Map(areas().map(e => [e.dataset.key, e.scrollTop]))
  redraw()
  for (const e of areas()) {
    const top = at.get(e.dataset.key)
    if (top === undefined) e.querySelector('.on')?.scrollIntoView({block: 'nearest'})
    else e.scrollTop = top
  }
}

export const modalOpen = () => document.querySelector('.modal') !== null

/** 在按鈕旁標出快捷鍵；按下那個鍵等於點它 */
export function hotkey(code: string, button: HTMLButtonElement) {
  button.dataset.hotkey = code
  button.append(h('kbd', {textContent: code === 'Escape' ? 'Esc' : keyName(code)}))
  return button
}

/** 點下對應快捷鍵的按鈕，有點到回傳 true。開著視窗時只看最上層那個 */
export function pressHotkey(e: KeyboardEvent) {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return false
  const code = e.code === 'NumpadEnter' ? 'Enter' : e.code
  // 焦點停在按鈕或欄位上時，Enter 照瀏覽器原本的行為
  if (code === 'Enter' && e.target instanceof Element && e.target.closest('button, input, select, textarea')) return false
  const scope = [...document.querySelectorAll('.modal')].pop() ?? ui()
  const button = scope.querySelector<HTMLButtonElement>(`button[data-hotkey="${code}"]:not(:disabled)`)
  if (!button) return false
  e.preventDefault()
  button.click()
  return true
}
