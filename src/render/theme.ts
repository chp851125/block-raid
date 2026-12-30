export const FONT = '"Microsoft JhengHei", "PingFang TC", "Noto Sans TC", sans-serif'
export const COLOR = {
  text: '#f1e2c4',
  sub: '#a89878',
  gold: 0xa3824e,
  bright: '#f5d684',
  panel: 0x14101a,
  well: 0x08070e,
  ok: 0x4caf6a,
  danger: 0xf08a24,
  down: 0xe0405a,
  guard: 0x3fa9e0,
  dead: 0x8a8590
}
/** 索引即格子的值：1–7 方塊、8 垃圾、9 炸彈 */
export const CELL_COLORS = ['#000000', '#48b8c4', '#d9a83c', '#8b52c4', '#5a9e50', '#c23b40', '#3f62b8', '#d0702c', '#4c4854', '#ff5130']
export const hex = (s: string) => parseInt(s.slice(1), 16)
