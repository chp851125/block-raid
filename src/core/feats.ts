import {ACHIEVEMENTS, type FeatView} from '../data/achievements'
import {DIFFICULTIES} from '../config/balance'
import {LORDS} from '../data/bosses'

/** 成就紀錄。只有單人模式有，跟著單人存檔走。 */
export interface Feats {
  /** 已達成、也領過金幣的成就 */
  done: string[]
  totals: {wins: number; losses: number; damage: number; lines: number; bombs: number; quads: number; tspins: number; perfects: number; items: number; skills: number}
  /** BOSS 挑戰打倒過的，`king:hard` */
  slain: string[]
}
export const newFeats = (): Feats => ({done: [], totals: {wins: 0, losses: 0, damage: 0, lines: 0, bombs: 0, quads: 0, tspins: 0, perfects: 0, items: 0, skills: 0}, slain: []})

/** 打完一場，把表現加進累積紀錄。carried 是這場帶進去還能用的技能（爬塔換層時可能已經用過）。 */
export function tally(f: Feats, {battle, me, choice, won}: NonNullable<FeatView['last']>, carried: boolean) {
  const t = f.totals
  t[won ? 'wins' : 'losses']++
  for (const k of ['damage', 'lines', 'bombs', 'quads', 'tspins', 'perfects'] as const) t[k] += me.stats[k]
  t.items += me.items.filter(i => !i).length
  if (carried && !me.skill) t.skills++
  if (!won || choice.mode !== 'challenge') return
  const key = `${battle.enemy.boss}:${choice.difficulty}`
  if (!f.slain.includes(key)) f.slain.push(key)
}

/** 找出剛達成的成就、發金幣，回傳新達成的代號；每個成就只會發一次 */
export function award(v: FeatView): string[] {
  const fresh = ACHIEVEMENTS.filter(a => !v.feats.done.includes(a.id) && a.value(v) >= a.goal)
  for (const a of fresh) {
    v.feats.done.push(a.id)
    v.purse.coins += a.coins
  }
  return fresh.map(a => a.id)
}

/** 存檔可能被改過或壞掉，每一欄都檢查 */
export function cleanFeats(raw: unknown): Feats {
  const r = (raw ?? {}) as Partial<Feats>
  const f = newFeats()
  const has = (list: unknown, id: string) => Array.isArray(list) && list.includes(id)
  f.done = ACHIEVEMENTS.map(a => a.id).filter(id => has(r.done, id))
  f.slain = LORDS.flatMap(b => Object.keys(DIFFICULTIES).map(d => `${b.id}:${d}`)).filter(k => has(r.slain, k))
  for (const k of Object.keys(f.totals) as (keyof Feats['totals'])[]) {
    const n = r.totals?.[k]
    if (Number.isFinite(n) && n! > 0) f.totals[k] = Math.min(1e12, Math.floor(n!))
  }
  return f
}
