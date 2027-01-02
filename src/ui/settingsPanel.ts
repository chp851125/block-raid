import {HANDLING_RANGE} from '../config/feel'
import {bindKey, defaultSettings, KEY_LABELS, keyName, settings, type KeyAction} from '../game/settings'
import {h, modal} from './dom'
import {openHelp} from './helpPanel'

const LEVELS = ['關閉', '減弱', '完整']

export function openSettings(onChange: () => void = () => {}) {
  const body = h('div', {className: 'settings'})
  const slider = (label: string, min: number, max: number, step: number, value: number, show: (v: number) => string, set: (v: number) => void, volume?: 'sfx' | 'music') => {
    const out = h('output', {textContent: show(value)})
    const input = h('input', {type: 'range', min: `${min}`, max: `${max}`, step: `${step}`, value: `${value}`})
    // 右上角的音量鈕靠這個找到同一項
    if (volume) input.dataset.volume = volume
    input.oninput = () => {
      set(+input.value)
      out.textContent = show(+input.value)
      onChange()
    }
    return h('label', {className: 'row'}, h('span', {textContent: label}), input, out)
  }
  const level = (label: string, key: 'shake' | 'flash') => {
    const sel = h('select', {}, ...LEVELS.map((t, i) => h('option', {value: `${i}`, textContent: t, selected: settings[key] === i})))
    sel.onchange = () => {
      settings[key] = +sel.value as 0 | 1 | 2
      onChange()
    }
    return h('label', {className: 'row'}, h('span', {textContent: label}), sel)
  }
  const keyRow = (a: KeyAction) => {
    const btn = h('button', {textContent: settings.keys[a].map(keyName).join('、') || '未設定'})
    btn.onclick = () => {
      btn.textContent = '請按下按鍵…'
      const take = (e: KeyboardEvent) => {
        e.preventDefault()
        e.stopImmediatePropagation()
        removeEventListener('keydown', take, true)
        if (e.code !== 'Escape') bindKey(settings.keys, a, e.code)
        onChange()
        render()
      }
      addEventListener('keydown', take, true)
      btn.onblur = () => {
        removeEventListener('keydown', take, true)
        if (btn.isConnected) btn.textContent = settings.keys[a].map(keyName).join('、') || '未設定'
      }
    }
    return h('div', {className: 'row'}, h('span', {textContent: KEY_LABELS[a]}), btn)
  }
  const render = () => {
    const [dasMin, dasMax] = HANDLING_RANGE.das
    const [arrMin, arrMax] = HANDLING_RANGE.arr
    const [softMin, softMax] = HANDLING_RANGE.soft
    const percent = (v: number) => `${Math.round(v * 100)}%`
    body.replaceChildren(
      h('section', {},
        h('button', {textContent: '玩法說明', onclick: openHelp}),
        h('h3', {textContent: '手感'}),
        slider('DAS（開始連續移動）', dasMin, dasMax, 5, settings.handling.das, v => `${v} 毫秒`, v => (settings.handling.das = v)),
        slider('ARR（連續移動間隔）', arrMin, arrMax, 1, settings.handling.arr, v => (v ? `${v} 毫秒` : '瞬間'), v => (settings.handling.arr = v)),
        slider('加速往下（每格間隔，越小越快）', softMin, softMax, 5, settings.handling.soft, v => `${v} 毫秒`, v => (settings.handling.soft = v)),
        h('h3', {textContent: '畫面與聲音'}),
        level('畫面震動', 'shake'),
        level('閃光特效', 'flash'),
        slider('音效', 0, 1, 0.05, settings.sfx, percent, v => (settings.sfx = v), 'sfx'),
        slider('音樂', 0, 1, 0.05, settings.music, percent, v => (settings.music = v), 'music')),
      h('section', {},
        h('h3', {textContent: '按鍵（點一下再按新的鍵）'}),
        ...(Object.keys(KEY_LABELS) as KeyAction[]).map(keyRow),
        h('button', {
          textContent: '全部恢復預設',
          onclick: () => {
            Object.assign(settings, defaultSettings())
            onChange()
            render()
          }
        })))
  }
  render()
  return modal('設定', body)
}
