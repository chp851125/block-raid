import {settings, type KeyAction} from './settings'

export interface InputTarget {
  press(a: KeyAction): void
  release(a: KeyAction): void
  releaseAll(): void
}

const actionOf = (code: string) =>
  (Object.keys(settings.keys) as KeyAction[]).find(a => settings.keys[a].includes(code))

/** 鍵盤輸入；打字或開著面板時不攔截。 */
export function bindInput(target: InputTarget, active: () => boolean) {
  const typing = (e: Event) => e.target instanceof HTMLElement && e.target.closest('input, select, textarea') !== null
  addEventListener('keydown', e => {
    if (!active() || typing(e) || e.ctrlKey && e.code !== 'ControlLeft') return
    const a = actionOf(e.code)
    if (!a) return
    e.preventDefault()
    if (!e.repeat) target.press(a)
  })
  addEventListener('keyup', e => {
    const a = actionOf(e.code)
    if (a) target.release(a)
  })
  addEventListener('blur', () => target.releaseAll())
}
