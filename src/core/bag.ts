import {PIECES, type Piece} from './pieces'
import {shuffle, type RngState} from './rng'

/** 7-bag：每七塊內每種恰好出現一次。 */
export class Bag {
  private queue: Piece[] = []
  private rng: RngState

  constructor(seed: number) {
    this.rng = {s: seed}
  }

  private fill(n: number) {
    while (this.queue.length < n) this.queue.push(...shuffle(this.rng, PIECES))
  }

  next(): Piece {
    this.fill(1)
    return this.queue.shift()!
  }

  peek(n: number): Piece[] {
    this.fill(n)
    return this.queue.slice(0, n)
  }

  /** 目前狀態的副本，復原用 */
  save() {
    return {queue: [...this.queue], rng: this.rng.s}
  }
  load(m: {queue: Piece[]; rng: number}) {
    this.queue = [...m.queue]
    this.rng = {s: m.rng}
  }

  /** 把接下來 n 塊換成指定方塊 */
  replace(n: number, piece: Piece) {
    this.fill(n)
    this.queue.fill(piece, 0, n)
  }
}
