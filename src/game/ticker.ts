/** 用 Worker 計時：分頁切到背景時一般計時器會被大幅放慢，戰鬥就會停住。 */
export function startTicker(ms: number, tick: () => void): () => void {
  try {
    const url = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${ms})`], {type: 'text/javascript'}))
    const worker = new Worker(url)
    URL.revokeObjectURL(url)
    worker.onmessage = tick
    return () => worker.terminate()
  } catch {
    const id = setInterval(tick, ms)
    return () => clearInterval(id)
  }
}
