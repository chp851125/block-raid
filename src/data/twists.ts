export type TwistId = 'rubble' | 'haste' | 'armor' | 'regen' | 'fury' | 'heavy' | 'rush' | 'magazine' | 'rhythm' | 'seal' | 'fog' | 'glass'

/** 關卡規則：整場有效，開打前就看得到。數值在 src/config/balance.ts 的 TWIST。 */
export interface TwistDef {
  id: TwistId
  name: string
  desc: string
}

export const TWISTS: TwistDef[] = [
  {id: 'rubble', name: '殘垣', desc: '一開場就有 5 行垃圾等著升上來'},
  {id: 'haste', name: '急攻', desc: '敵人出手快兩成'},
  {id: 'armor', name: '重甲', desc: '一次只消 1 或 2 行的傷害減半；四行與 T 轉加三成'},
  {id: 'regen', name: '癒合', desc: '敵人 6 秒沒受傷就開始回血'},
  {id: 'fury', name: '漸怒', desc: '每過 30 秒，敵人出手再快一點'},
  {id: 'heavy', name: '沉磚', desc: '方塊落得比平常快三倍'},
  {id: 'rush', name: '加速', desc: '每消 8 行升 1 級 LEVEL，方塊越落越快'},
  {id: 'magazine', name: '火藥庫', desc: '垃圾行變多，但炸彈傷害加倍'},
  {id: 'rhythm', name: '連綿', desc: '單發消行傷害減三成；連擊兩段以上加五成'},
  {id: 'seal', name: '封印', desc: '整場不能暫存'},
  {id: 'fog', name: '濃霧', desc: '看不到方塊會落在哪裡的影子'},
  {id: 'glass', name: '琉璃', desc: '你的傷害多三成，但垃圾行也變多'}
]

const byId = new Map(TWISTS.map(t => [t.id, t]))
export const twistOf = (id: TwistId) => byId.get(id)!
