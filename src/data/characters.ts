export type SkillId = 'sweep' | 'rage' | 'shield' | 'support' | 'freeze' | 'swap' | 'mine' | 'veil'

export interface CharacterDef {
  id: string
  name: string
  intro: string
  skill: {id: SkillId; name: string; desc: string}
}

/** 技能綁角色，同隊可以重複。數值在 src/config/balance.ts 的 SKILL。 */
export const CHARACTERS: CharacterDef[] = [
  {id: 'sweeper', name: '灰燼掃墓人', intro: '掃了一輩子的墓，沒想到有一天要掃方塊。', skill: {id: 'sweep', name: '清道夫', desc: '清掉自己底部 2 行'}},
  {id: 'berserker', name: '裂斧狂徒', intro: '兩把斧頭，零個計畫。', skill: {id: 'rage', name: '狂戰', desc: '10 秒內傷害加倍'}},
  {id: 'knight', name: '鐵幕騎士', intro: '盾比人高，門都進不去。', skill: {id: 'shield', name: '護盾', desc: '15 秒內替全隊擋下一次攻擊，點名也擋得住'}},
  {id: 'cleric', name: '提燈修士', intro: '燈是租的，光是真的。', skill: {id: 'support', name: '支援', desc: '清掉一位隊友底部 3 行；單人時清自己 2 行'}},
  {id: 'mage', name: '霜鐘術士', intro: '敲一下鐘，全世界都得等他。', skill: {id: 'freeze', name: '凍結', desc: '敵人的攻擊倒數暫停 6 秒'}},
  {id: 'gambler', name: '命運賭徒', intro: '他說這次一定會來長條，這次是真的。', skill: {id: 'swap', name: '換牌', desc: '接下來 3 塊全部變成長條'}},
  {id: 'bomber', name: '爆破工匠', intro: '所有問題都能用炸藥解決，包括炸藥造成的問題。', skill: {id: 'mine', name: '埋雷', desc: '自己最底下 4 行方塊變成炸彈行'}},
  {id: 'assassin', name: '無影刺客', intro: '大家都說沒看過他，可能只是沒注意。', skill: {id: 'veil', name: '遁影', desc: '自己的仇恨歸零，8 秒內不會被單體攻擊選中'}}
]

const byId = new Map(CHARACTERS.map(c => [c.id, c]))
export const characterOf = (id: string) => byId.get(id) ?? CHARACTERS[0]
export const isCharacter = (id: unknown): id is string => typeof id === 'string' && byId.has(id)
