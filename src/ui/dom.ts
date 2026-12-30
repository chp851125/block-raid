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
  const esc = (e: KeyboardEvent) => e.code === 'Escape' && close()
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
