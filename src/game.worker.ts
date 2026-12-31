import { opening, observe, resolve, orders, replay, type View, type Plan } from '../engine/index.ts'
export type Command =
  { kind: 'start' } | { kind: 'replay' } | { kind: 'order'; turn: number; name?: string }
export type Reply = { view: View; error?: string; verified?: boolean }
let state = opening()
let log: Plan[][] = []
self.onmessage = ({ data }: MessageEvent<Command>) => {
  try {
    if (data.kind === 'start') {
      state = opening()
      log = []
    } else if (data.kind === 'replay') {
      const fromStart = replay(log)
      if (JSON.stringify(fromStart) !== JSON.stringify(state))
        throw Error('Replay differs from the recorded turn.')
      state = fromStart
    } else {
      const plans = orders(data.name).map((p) => ({ ...p, turn: data.turn }))
      state = resolve(state, plans)
      log.push(plans)
    }
    self.postMessage({ view: observe(state), verified: data.kind === 'replay' } satisfies Reply)
  } catch (error) {
    self.postMessage({ view: observe(state), error: (error as Error).message } satisfies Reply)
  }
}
