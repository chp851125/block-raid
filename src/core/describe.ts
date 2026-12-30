import type {Battle} from './battle'
import type {MoveDef} from '../data/types'

const seconds = (ms: number) => `${Math.round(ms / 1000)} 秒`

/** 招式的簡短說明，數字已含難度與階段倍率 */
export function describeMove(b: Battle, m: MoveDef): string {
  const t = m.target
  const who = t.type === 'all' ? '全體' : t.type === 'aggro' ? '仇恨' : t.count > 1 || t.perPlayer ? '隨機多人' : '隨機'
  const what = m.effects.map(e => {
    if (e.type === 'garbage') return `${b.rowsOf(e.rows, m)} 行${e.bombs ? '含炸彈' : ''}`
    if (e.type === 'blind') return `遮預覽 ${seconds(e.ms)}`
    if (e.type === 'lock') return `鎖暫存 ${seconds(e.ms)}`
    if (e.type === 'drain') return '命中回血'
    if (e.type === 'aggroReset') return '仇恨重置'
    return '永久陣亡點名'
  })
  return `${who}　${what.join('、')}`
}
