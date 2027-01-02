import {settings} from '../game/settings'
import {h} from './dom'

const CHANNELS = [['sfx', '音效'], ['music', '音樂']] as const
const percent = (v: number) => `${Math.round(v * 100)}%`

/** 右上角常駐的音量鈕，任何畫面（含開著視窗時）都能調。beside 是排在它左邊的按鈕 */
export function volumeControl(onChange: () => void, beside: HTMLButtonElement) {
  const panel = h('div', {className: 'levels-box', hidden: true})
  const row = ([key, label]: (typeof CHANNELS)[number]) => {
    const out = h('output', {textContent: percent(settings[key])})
    const input = h('input', {type: 'range', min: '0', max: '1', step: '0.05', value: `${settings[key]}`})
    input.oninput = () => {
      settings[key] = +input.value
      out.textContent = percent(settings[key])
      // 設定視窗開著的話，那邊的滑桿一起動
      for (const other of document.querySelectorAll<HTMLInputElement>(`input[data-volume="${key}"]`)) {
        other.value = input.value
        other.nextElementSibling!.textContent = out.textContent
      }
      onChange()
    }
    // 調完放掉焦點，方向鍵才會回到方塊上
    input.onchange = () => input.blur()
    return h('label', {className: 'row'}, h('span', {textContent: label}), input, out)
  }
  const button = h('button', {textContent: '音量', onclick: () => {
    if (panel.hidden) panel.replaceChildren(...CHANNELS.map(row))
    panel.hidden = !panel.hidden
  }})
  // 不搶焦點，免得空白鍵或 Enter 又按到它
  button.onmousedown = beside.onmousedown = e => e.preventDefault()
  const root = h('div', {className: 'volume'}, h('div', {className: 'bar'}, beside, button), panel)
  addEventListener('pointerdown', e => ![button, panel].some(x => x.contains(e.target as Node)) && (panel.hidden = true))
  return root
}
