/** 1–6 人的 BOSS HP 倍率 */
export const HP_MULT = [1, 1.45, 1.8, 2.1, 2.35, 2.55] as const

export const hpMultiplier = (party: number, override?: readonly number[]) => {
  const table = override ?? HP_MULT
  return table[Math.min(Math.max(party, 1), table.length) - 1]
}

/** 人數改變：最大 HP 換成新人數，剩餘比例不變。還沒打倒的至少留 1 點。 */
export function rescale(e: {hp: number; maxHp: number}, from: number, to: number, override?: readonly number[]) {
  const ratio = e.hp / e.maxHp
  const maxHp = Math.max(1, Math.round((e.maxHp / hpMultiplier(from, override)) * hpMultiplier(to, override)))
  e.hp = e.hp <= 0 ? 0 : Math.max(1, Math.round(maxHp * ratio))
  e.maxHp = maxHp
}
