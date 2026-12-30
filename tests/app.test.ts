import {expect, it} from 'vitest'
import {APP_ID, MAX_PLAYERS} from '../src/config/app'

it('房間最多六人，連線識別碼固定', () => {
  expect(MAX_PLAYERS).toBe(6)
  expect(APP_ID).toBe('block-raid')
})
