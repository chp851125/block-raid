import {cleanPurse, newPurse, type Purse} from '../core/shop'
import {cleanFeats, newFeats, type Feats} from '../core/feats'
import {cleanSpeed, newSpeedRecord, type SpeedRecord} from '../core/speed'
import {newProgress, type Progress} from '../core/modes'
import {HANDLING_RANGE} from '../config/feel'
import {CHARACTERS, isCharacter} from '../data/characters'
import {STAGES} from '../data/stages'
import {defaultSettings, KEY_LABELS, type KeyAction, type Settings} from './settings'

/** 單人的個人資料。只有「紀錄」開啟時才會寫進瀏覽器。 */
export interface Profile {
  char: string
  purse: Purse
  progress: Progress
  feats: Feats
  /** 速度挑戰的個人最佳 */
  speed: SpeedRecord
}
export const newProfile = (): Profile => ({char: CHARACTERS[0].id, purse: newPurse(), progress: newProgress(), feats: newFeats(), speed: newSpeedRecord()})

export const SAVE_KEY = 'block-raid'
const PREFIX = 'BR1-'
/** 存檔版本。2：音量預設改成 30%，在那之前存的舊預設值要跟著換 */
const VERSION = 2

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
export interface SaveData {
  profile: Profile
  settings: Settings
}

const clamp = (v: unknown, min: number, max: number, or: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : or)
const whole = (v: unknown, max: number) => Math.floor(clamp(v, 0, max, 0))

/** 存檔可能被改過或壞掉，每一欄都檢查 */
export function cleanSave(raw: unknown): SaveData | null {
  if (!raw || typeof raw !== 'object' || !('profile' in raw)) return null
  const {profile: p, settings: s, v} = raw as {profile?: Partial<Profile>; settings?: Partial<Settings>; v?: number}
  const base = defaultSettings()
  const keys = {...base.keys}
  /** 舊存檔裡沒動過的音量（等於當時的預設）換成新預設 */
  const volume = (now: unknown, before: number, or: number) => (!v && now === before ? or : clamp(now, 0, 1, or))
  for (const a of Object.keys(KEY_LABELS) as KeyAction[]) {
    const k = s?.keys?.[a]
    if (Array.isArray(k) && k.every(x => typeof x === 'string')) keys[a] = k.slice(0, 3)
  }
  return {
    profile: {
      char: isCharacter(p?.char) ? p.char : CHARACTERS[0].id,
      purse: cleanPurse(p?.purse),
      progress: {stage: whole(p?.progress?.stage, STAGES.length - 1), done: STAGES.flatMap((_, i) => (Array.isArray(p?.progress?.done) && p.progress.done.includes(i) ? [i] : [])), floor: whole(p?.progress?.floor, 9999)},
      feats: cleanFeats(p?.feats),
      speed: cleanSpeed(p?.speed)
    },
    settings: {
      keys,
      handling: {
        das: clamp(s?.handling?.das, ...HANDLING_RANGE.das, base.handling.das),
        arr: clamp(s?.handling?.arr, ...HANDLING_RANGE.arr, base.handling.arr),
        soft: clamp(s?.handling?.soft, ...HANDLING_RANGE.soft, base.handling.soft)
      },
      shake: whole(s?.shake ?? 2, 2) as 0 | 1 | 2,
      flash: whole(s?.flash ?? 2, 2) as 0 | 1 | 2,
      sfx: volume(s?.sfx, 0.7, base.sfx),
      music: volume(s?.music, 0.4, base.music)
    }
  }
}

const pack = (d: SaveData) => JSON.stringify({...d, v: VERSION})

export class SaveFile {
  constructor(private store: Store | null) {}

  load(): SaveData | null {
    try {
      return cleanSave(JSON.parse(this.store?.getItem(SAVE_KEY) ?? 'null'))
    } catch {
      return null
    }
  }
  /** 回傳有沒有寫成功（無痕模式或空間不足會失敗） */
  write(d: SaveData): boolean {
    try {
      if (!this.store) return false
      this.store.setItem(SAVE_KEY, pack(d))
      return true
    } catch {
      return false
    }
  }
  erase() {
    try {
      this.store?.removeItem(SAVE_KEY)
    } catch { /* 沒有儲存空間就沒有東西要刪 */ }
  }
}

export const exportCode = (d: SaveData) => PREFIX + btoa(pack(d))
export function importCode(code: string): SaveData | null {
  const text = code.replace(/\s/g, '')
  if (!text.startsWith(PREFIX)) return null
  try {
    return cleanSave(JSON.parse(atob(text.slice(PREFIX.length))))
  } catch {
    return null
  }
}
