import {joinRoom} from 'trystero'
import {APP_ID} from '../config/app'
import type {Connect} from './transport'

/** 同一房號必須等前一次完全離開才能再加入。 */
let leaving: Promise<void> = Promise.resolve()

export const connectTrystero: Connect = ({roomId, password}, handlers) => {
  let closed = false
  const ready = leaving.then(() => {
    if (closed) return null
    const room = joinRoom(
      // 每個分頁都是獨立玩家
      {appId: APP_ID, password, identity: 'none', relayConfig: {warnOnRelayFailure: false}},
      roomId
    )
    const text = room.makeAction<string>('msg')
    text.onMessage((data, {peerId}) => {
      try {
        handlers.onMessage(JSON.parse(data), peerId)
      } catch (e) {
        console.warn('忽略無法處理的訊息', e)
      }
    })
    room.onPeerJoin(({peerId}) => handlers.onJoin(peerId))
    room.onPeerLeave(({peerId}) => handlers.onLeave(peerId))
    room.onError(e => {
      if (e.code === 'decrypt-failed') handlers.onError('wrong-password')
      else if (e.code === 'peer-connect-failed') handlers.onError('connect-failed')
      else if (e.code === 'relay-failed') handlers.onError('relay-failed')
    })
    return {room, text}
  })
  ready.catch(e => {
    console.error(e)
    handlers.onError('relay-failed')
  })
  return {
    // 對方剛好離線時傳送會失敗，離線事件會另外處理
    send: (msg, to) =>
      void ready.then(r => r?.text.send(JSON.stringify(msg), to ? {target: to} : undefined)).catch(() => {}),
    leave: () => {
      closed = true
      leaving = ready.then(r => r?.room.leave()).catch(() => {})
      return leaving
    }
  }
}
