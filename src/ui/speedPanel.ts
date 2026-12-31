import {SPEED} from '../config/balance'
import {clock, type SpeedRecord, type SpeedRun} from '../core/speed'
import {layoutOf} from '../data/layouts'
import {ESCAPES} from '../data/speed'
import {h} from './dom'
import {endBox} from './endBox'
import {live, tap, type PracticeActions, type PracticePanel} from './practicePanel'
import {bestLine} from './soloPicker'

const END = {over: '挑戰結束', won: '逃出來了！', late: '來不及了', crushed: '堆滿了'} as const

/** 挑戰中右側的說明；時間與 LEVEL 顯示在盤面旁邊*/
export function speedPanel(t: SpeedRun, best: SpeedRecord, on: PracticeActions): PracticePanel {
  const {escape: e} = t
  const more = () => h('div', {className: 'bar tools'}, tap('重新開始', () => t.restart()), tap('設定', on.settings), tap('換一個挑戰', on.leave))
  return live(() => [t.result], () => {
    const head = [h('small', {className: 'hint', textContent: e ? '限時逃離' : '無盡加速'}), h('h2', {textContent: e?.name ?? `從 LEVEL ${t.start} 開始`})]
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

/** 結束時中央的結算；fresh 是這次破的紀錄 */
export function speedEnd(t: SpeedRun, fresh: string[], on: PracticeActions & {race(id: string): void}) {
  const {escape: e} = t
  const won = t.result === 'won'
  const next = won ? ESCAPES[ESCAPES.indexOf(e!) + 1] : undefined
  return endBox({
    won: won || t.result === 'over',
    small: e ? `限時逃離・${e.name}` : `無盡加速・從 LEVEL ${t.start} 開始`,
    title: END[t.result as keyof typeof END],
    lines: [e ? (won ? e.won : e.lost) : '方塊堆到頂了，這次就到這裡。'],
    stats: [['LEVEL', `${t.level}`], ['消行', e ? `${t.lines} / ${e.lines}` : `${t.lines}`], ['時間', clock(t.ms)]],
    best: fresh.length ? `新紀錄：${fresh.join('、')}` : '',
    actions: [...(next ? [[`下一個：${next.name}`, () => on.race(next.id)] as [string, () => void]] : []), ['再挑戰一次', () => t.restart()], ['回到選關', on.leave]]
  })
}
