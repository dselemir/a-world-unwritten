import {
  opening,
  generate,
  observe,
  resolve,
  replay,
  type View,
  type Plan,
  type TownOrder,
} from '../engine/index.ts'
import type { Point } from '../engine/terrain.ts'
export type Command =
  | { kind: 'start'; seed?: string }
  | { kind: 'replay' }
  | ({ kind: 'order'; turn: number; name?: string; move?: Point } & TownOrder)
export type Reply = { view: View; error?: string; verified?: boolean }
let start = opening()
let state = start
let log: Plan[][] = []
self.onmessage = ({ data }: MessageEvent<Command>) => {
  try {
    if (data.kind === 'start') {
      start = data.seed === undefined ? opening() : generate(data.seed)
      state = start
      log = []
    } else if (data.kind === 'replay') {
      const fromStart = replay(log, start)
      if (JSON.stringify(fromStart) !== JSON.stringify(state))
        throw Error('Replay differs from the recorded turn.')
      state = fromStart
    } else {
      const { turn, move, name } = data
      const plans: Plan[] = [
        move
          ? { actor: 'home', turn, action: 'move', x: move.x, y: move.y }
          : name === undefined
            ? {
                actor: 'home',
                turn,
                action: 'hold',
                reserve: data.reserve,
                labour: data.labour,
                levy: data.levy,
                buildMarket: data.buildMarket,
                relief: data.relief,
              }
            : { actor: 'home', turn, action: 'found', name },
        { actor: 'rival', turn, action: 'hold' },
      ]
      state = resolve(state, plans)
      log.push(plans)
    }
    self.postMessage({ view: observe(state), verified: data.kind === 'replay' } satisfies Reply)
  } catch (error) {
    self.postMessage({ view: observe(state), error: (error as Error).message } satisfies Reply)
  }
}
