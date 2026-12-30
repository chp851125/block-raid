import type {SaveData} from '../game/save'
import {exportCode, importCode} from '../game/save'
import {h, modal} from './dom'

/** 第一次進單人時問要不要紀錄 */
export function askRecord(done: (on: boolean) => void) {
  let answered = false
  const pick = (on: boolean) => {
    answered = true
    close()
    done(on)
  }
  const close = modal('要開啟紀錄嗎？', h('div', {className: 'form'},
    h('p', {textContent: '開啟後，關卡進度、成就、金幣、道具、外觀和設定會存在這個瀏覽器。'}),
    h('p', {textContent: '不開啟就完全不留資料，關掉網頁後從頭開始。之後隨時能在大廳切換。'}),
    h('div', {className: 'bar'},
      h('button', {className: 'primary', textContent: '開啟紀錄', onclick: () => pick(true)}),
      h('button', {textContent: '不要紀錄', onclick: () => pick(false)}))), () => answered || done(false))
}

export function openRecord(o: {on: boolean; data(): SaveData; toggle(on: boolean): void; load(d: SaveData): void}) {
  const code = h('textarea', {rows: 5, placeholder: '把匯出的紀錄碼貼在這裡'})
  code.setAttribute('aria-label', '紀錄碼')
  const note = h('p', {className: 'error'})
  note.setAttribute('aria-live', 'polite')
  let sure = false
  const off = h('button', {textContent: '關閉紀錄'})
  off.onclick = () => {
    if (!sure) {
      sure = true
      off.textContent = '確定關閉並刪除存檔'
      note.textContent = '關閉後會刪除瀏覽器裡的存檔。想保留的話，請先匯出。'
      return
    }
    close()
    o.toggle(false)
  }
  const close = modal('單人紀錄', h('div', {className: 'form'},
    h('p', {textContent: o.on ? '紀錄開啟中，進度會自動存在這個瀏覽器。' : '紀錄關閉中，關掉網頁後進度就會消失。'}),
    h('div', {className: 'bar'}, o.on ? off : h('button', {className: 'primary', textContent: '開啟紀錄', onclick: () => {
      close()
      o.toggle(true)
    }})),
    code, note,
    h('div', {className: 'bar'},
      h('button', {textContent: '匯出', onclick: async () => {
        code.value = exportCode(o.data())
        code.select()
        note.textContent = await navigator.clipboard.writeText(code.value).then(() => '紀錄碼已複製，貼到安全的地方保存', () => '請手動複製上面的紀錄碼')
      }}),
      h('button', {textContent: '匯入', onclick: () => {
        const d = importCode(code.value)
        if (!d) return void (note.textContent = '這不是有效的紀錄碼')
        close()
        o.load(d)
      }}))))
}
