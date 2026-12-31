import {SPEED} from '../config/balance'
import {clock, type SpeedRecord, type SpeedRun} from '../core/speed'
import {layoutOf} from '../data/layouts'
import {h} from './dom'
import {live, tap, type PracticeActions, type PracticePanel} from './practicePanel'
import {bestLine} from './soloPicker'

const END = {over: '堆滿了', won: '逃出來了！', late: '來不及了', crushed: '堆滿了'} as const

/** 挑戰中右側的說明；時間與 LEVEL 顯示在盤面旁邊。fresh 是這次破的紀錄 */
export function speedPanel(t: SpeedRun, best: SpeedRecord, fresh: () => string[], on: PracticeActions): PracticePanel {
  const {escape: e} = t
  const num = (label: string, v: string) => h('div', {}, h('dt', {textContent: label}), h('dd', {textContent: v}))
  const more = () => h('div', {className: 'bar tools'}, tap('重新開始', () => t.restart()), tap('設定', on.settings), tap('換一個挑戰', on.leave))
  return live(() => [t.result, fresh()], () => {
    const head = [h('small', {className: 'hint', textContent: e ? '限時逃離' : '無盡加速'}), h('h2', {textContent: e?.name ?? `從 LEVEL ${t.start} 開始`})]
    if (t.result !== 'none') return [...head,
      h('p', {className: t.result === 'won' ? 'good' : 'say', textContent: END[t.result]}),
      !!e && h('p', {textContent: t.result === 'won' ? e.won : e.lost}),
      h('dl', {className: 'stats three'}, num('LEVEL', `${t.level}`), num('消行', e ? `${t.lines} / ${e.lines}` : `${t.lines}`), num('時間', clock(t.ms))),
      fresh().length > 0 && h('p', {className: 'best', textContent: `新紀錄：${fresh().join('、')}`}),
      h('div', {className: 'bar'}, tap('再挑戰一次', () => t.restart(), 'primary')),
      h('div', {className: 'bar tools'}, tap('設定', on.settings), tap('換一個挑戰', on.leave))]
    return [...head,
      h('p', {textContent: e?.intro ?? '沒有 BOSS，也沒有垃圾行，只有越來越快的方塊。'}),
      h('h3', {textContent: '目標'}),
      h('ul', {className: 'goals'},
        h('li', {textContent: e ? `${e.ms / 1000} 秒內消滿 ${e.lines} 行` : '撐得越久越好，堆滿就結束'}),
        h('li', {textContent: `每消 ${SPEED.linesPerLevel} 行升 1 級，方塊跟著變快${e ? `；從 LEVEL ${e.level} 開始` : `，最高 LEVEL ${SPEED.gravity.length}`}`}),
        e?.layout && h('li', {textContent: `初始方塊：${layoutOf(e.layout).name}`})),
      h('p', {className: 'best', textContent: !e ? bestLine(best) : best.escapes[e.id] ? `最短時間：${clock(best.escapes[e.id])}` : '還沒有逃出來過'}),
      more()]
  })
}
