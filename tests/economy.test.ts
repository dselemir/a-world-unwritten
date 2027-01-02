import test from 'node:test'
import assert from 'node:assert/strict'
import {
  opening,
  orders,
  resolve,
  observe,
  replay,
  generate,
  type Plan,
  type World,
} from '../engine/index.ts'
import { previewTown, type TownOrder } from '../engine/settlement.ts'

function batch(w: World, change: TownOrder = {}): Plan[] {
  return [
    { actor: 'home', action: 'hold', turn: w.turn, ...change },
    { actor: 'rival', action: 'hold', turn: w.turn },
  ]
}
function step(w: World, change: TownOrder = {}) {
  const before = structuredClone(w)
  const view = observe(w)
  if (view.home.kind !== 'town') throw Error('Town required')
  const preview = previewTown(view.tiles, view.home, w.turn, view.accounts, change)
  const next = resolve(w, batch(w, change))
  const report = next.reports.at(-1)
  if (report?.kind !== 'harvest') throw Error('Harvest required')
  assert.deepEqual(report, preview)
  assert.deepEqual(w, before)
  assert.equal(
    report.idle + Object.values(report.jobs).reduce((a, b) => a + b, 0),
    w.home.stores.people,
  )
  assert.equal(
    next.accounts.domestic + next.accounts.treasury,
    w.accounts.domestic + w.accounts.treasury,
  )
  return { next, report }
}
const founded = () => resolve(opening(), orders('Brook'))
test('E04 • collect only available coins, pay once from opening funds and activate the stall next turn', () => {
  const w = founded()
  w.accounts = { treasury: 23, domestic: 1 }
  const a = step(w, { levy: 2, buildMarket: true, labour: 'commerce' })
  assert.deepEqual(a.next.accounts, { treasury: 22, domestic: 2 })
  assert.equal(a.report.paid, 2)
  assert.equal(a.report.collected, 1)
  assert.equal(a.report.jobs.merchants, 0)
  assert.equal(a.report.jobs.builders, 1)
  assert.equal(a.next.home.stores.timber, 4)
  const b = step(a.next)
  assert.equal(b.report.jobs.merchants, 1)
  assert.equal(b.report.paid, 0)
  assert.equal(b.next.research.exchange, 2)
  assert.deepEqual(b.next.accounts, { treasury: 24, domestic: 0 })
  assert.equal(step(b.next).report.jobs.merchants, 0)
  assert.throws(() => resolve(b.next, batch(b.next, { buildMarket: true })))
})
test('E04 • only producing towns pay. Manual jobs persist, new workers stay idle, automatic jobs resume', () => {
  const w = founded()
  const manual = { farmers: 2, woodcutters: 0, researchers: 0, merchants: 0 }
  const a = step(w, { labour: manual, levy: 2 })
  manual.farmers = 0
  const b = step(a.next)
  assert.equal(b.report.jobs.farmers, 2)
  assert.equal(step(b.next).report.idle, 3)
  assert.equal(step(b.next, { labour: 'research' }).report.jobs.researchers, 1)
  assert.equal(step(w, { labour: manual, levy: 2 }).report.collected, 0)
})
test('E04 • invalid orders and unfunded construction fail atomically, even when this turn raises money', () => {
  const w = founded()
  w.accounts = { treasury: 1, domestic: 23 }
  const copy = structuredClone(w)
  const zero = { farmers: 0, woodcutters: 0, researchers: 0, merchants: 0 }
  for (const bad of [
    { levy: 2, buildMarket: true },
    { levy: -1 },
    { levy: 1.2 },
    { levy: null },
    { levy: '2' },
    { buildMarket: 1 },
    { labour: null },
    { labour: 'wrong' },
    { labour: {} },
    { labour: { ...zero, merchants: 1 } },
    { labour: { ...zero, farmers: 3 } },
    { labour: { ...zero, researchers: -1 } },
    { labour: { ...zero, woodcutters: 0.5 } },
    { labour: { ...zero, builders: 1 } },
  ])
    assert.throws(() => resolve(w, batch(w, bad as TownOrder)))
  assert.throws(() => resolve(opening(), batch(opening(), { levy: 1 })))
  assert.deepEqual(w, copy)
  const s = founded()
  s.home.stores.timber = 1
  assert.throws(() => resolve(s, batch(s, { buildMarket: true })))
  assert.throws(() =>
    resolve(
      founded(),
      batch(founded(), {
        buildMarket: true,
        labour: { ...zero, farmers: 2, woodcutters: 1, researchers: 1 },
      }),
    ),
  )
})
test('E04 • standing jobs survive shortages and cannot block a turn after losses', () => {
  const w = founded()
  w.home.stores.food = 0
  w.home.stores.people = 2
  const a = step(w, { labour: { farmers: 0, woodcutters: 1, researchers: 1, merchants: 0 } })
  const b = step(a.next)
  assert.equal(b.next.home.stores.people, 1)
  const c = step(b.next)
  assert.equal(c.report.jobs.woodcutters, 1)
  assert.equal(c.report.unfilled, 1)
})
test('E04 • private rival orders, replay and no compulsory end on turn 40', () => {
  const start = generate('trial-12')
  const log: Plan[][] = [
    [
      { actor: 'home', turn: 1, action: 'found', name: 'Oak' },
      { actor: 'rival', turn: 1, action: 'found', name: 'Elm' },
    ],
  ]
  let w = replay(log, start)
  const other = batch(w)
  other[1] = {
    actor: 'rival',
    turn: 2,
    action: 'hold',
    buildMarket: true,
    levy: 2,
    labour: 'construction',
  }
  assert.deepEqual(observe(resolve(w, other)), observe(resolve(w, batch(w))))
  for (let i = 0; i < 41; i++) {
    const plans = batch(w, i === 0 ? { buildMarket: true, labour: 'commerce', levy: 0 } : {})
    log.push(plans)
    w = resolve(w, plans)
  }
  assert.equal(w.turn, 43)
  assert.deepEqual(
    replay(
      log.map((x) => [...x].reverse()),
      start,
    ),
    w,
  )
  assert.throws(() => resolve({ ...w, schema: 3 }, batch(w)))
})

test('E04 • a one-off domestic payment reopens a market next turn, including paused manual jobs', () => {
  const a = step(founded(), { buildMarket: true, levy: 2 })
  const w = a.next
  w.accounts = { domestic: 2, treasury: 22 }
  const manual = { farmers: 2, researchers: 1, woodcutters: 0, merchants: 1 }
  assert.throws(() => resolve(w, batch(w, { relief: true })))
  const empty = step(w, { labour: manual }).next
  assert.equal(empty.accounts.domestic, 0)
  const stuck = step(empty, { levy: 0 })
  assert.equal(stuck.report.unfilled, 1)
  assert.equal(stuck.next.accounts.domestic, 0)
  const aid = step(stuck.next, { relief: true })
  assert.equal(aid.report.jobs.merchants, 0)
  assert.deepEqual(aid.next.accounts, { domestic: 2, treasury: 22 })
  const resumed = step(aid.next)
  assert.equal(resumed.report.jobs.merchants, 1)
  assert.equal(resumed.report.unfilled, 0)
  assert.equal(resumed.report.paid, 0)
  assert.deepEqual(resumed.next.accounts, aid.next.accounts)
  const poor = structuredClone(empty)
  poor.accounts.treasury = 1
  assert.throws(() => resolve(poor, batch(poor, { relief: true })))
})

test('E04 • priorities choose different jobs when three residents can work after reserving a builder', () => {
  const w = founded()
  const build = step(w, { labour: 'construction', buildMarket: true })
  const study = step(w, { labour: 'research', buildMarket: true })
  assert.equal(build.report.timber, 2)
  assert.equal(build.report.study, 0)
  assert.equal(study.report.timber, 0)
  assert.equal(study.report.study, 1)
  const growth = step(build.next, { labour: 'growth' })
  const trade = step(build.next, { labour: 'commerce' })
  assert.equal(growth.report.exchange, 0)
  assert.equal(trade.report.exchange, 1)
  assert.equal(trade.report.study, 0)
  assert.equal(growth.report.study, 1)
  const small = founded()
  small.home.stores.people = 2
  const timber = step(small, { labour: 'construction' })
  const grain = step(small, { labour: 'growth' })
  assert.equal(timber.report.harvest, 3)
  assert.equal(timber.report.timber, 2)
  assert.equal(grain.report.harvest, 6)
  assert.equal(grain.report.timber, 0)
})
