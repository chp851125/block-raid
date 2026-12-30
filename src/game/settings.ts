import {DEFAULT_HANDLING, type Handling} from '../config/feel'
import type {Action} from '../core/engine'

export type KeyAction = Action | 'skill' | 'item1' | 'item2' | 'target'

export const KEY_LABELS: Record<KeyAction, string> = {
  left: '左移',
  right: '右移',
  soft: '加速往下',
  hard: '直接到底',
  cw: '順時針旋轉',
  ccw: '逆時針旋轉',
  flip: '旋轉 180 度',
  hold: '暫存',
  skill: '角色技能',
  item1: '道具 1',
  item2: '道具 2',
  target: '切換支援對象'
}

export type KeyMap = Record<KeyAction, string[]>

export const DEFAULT_KEYS: KeyMap = {
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  soft: ['ArrowDown'],
  hard: ['Space'],
  cw: ['ArrowUp', 'KeyX'],
  ccw: ['KeyZ'],
  flip: ['KeyA'],
  hold: ['KeyC', 'ShiftLeft'],
  skill: ['KeyV'],
  item1: ['Digit1'],
  item2: ['Digit2'],
  target: ['Tab']
}

export interface Settings {
  keys: KeyMap
  handling: Handling
  /** 0 關閉、1 減弱、2 完整 */
  shake: 0 | 1 | 2
  flash: 0 | 1 | 2
  sfx: number
  music: number
}

export const defaultSettings = (): Settings => ({
  keys: structuredClone(DEFAULT_KEYS),
  handling: {...DEFAULT_HANDLING},
  shake: 2,
  flash: 2,
  sfx: 0.3,
  music: 0.3
})

export const settings: Settings = defaultSettings()

/** 指定按鍵；同一個鍵原本給別的動作時，從那邊移除。 */
export function bindKey(keys: KeyMap, action: KeyAction, code: string) {
  for (const a of Object.keys(keys) as KeyAction[]) keys[a] = keys[a].filter(k => k !== code)
  keys[action] = [code]
}

const NAMES: Record<string, string> = {
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: '空白鍵',
  ShiftLeft: '左 Shift', ShiftRight: '右 Shift', ControlLeft: '左 Ctrl', ControlRight: '右 Ctrl',
  AltLeft: '左 Alt', AltRight: '右 Alt', Enter: 'Enter', Tab: 'Tab', Backspace: '退格鍵'
}
export const keyName = (code: string) =>
  NAMES[code] ?? code.replace(/^Key|^Digit/, '').replace(/^Numpad/, '數字鍵盤 ')
/** 畫面上的小提示：這個動作目前設定的第一個鍵 */
export const keyHint = (a: KeyAction) => (settings.keys[a][0] ? `按 ${keyName(settings.keys[a][0])}` : '')
