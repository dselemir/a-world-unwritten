import test from 'node:test'
import assert from 'node:assert/strict'
import {
  opening,
  orders,
  observe,
  resolve,
  replay,
  type Plan,
  type World,
} from '../engine/index.ts'

function town(w: World) {
  if (w.home.kind !== 'town') throw Error('Expected a settlement')
  return w.home.town
}

function quiet(w: World, reserve?: 0 | 1): Plan[] {
  return [
    { actor: 'home', turn: w.turn, action: 'hold', reserve },
    { actor: 'rival', turn: w.turn, action: 'hold' },
  ]
}
function harvest(w: World, reserve?: 0 | 1) {
  const next = resolve(w, quiet(w, reserve))
  const r = next.reports.at(-1)
  if (r?.kind !== 'harvest') throw Error('Expected harvest')
  const a = w.home.stores,
    b = next.home.stores
  assert.equal(r.meals + r.unmet, a.people)
  assert.equal(b.food, a.food + r.harvest - r.meals - r.growthCost)
  assert.equal(b.timber, a.timber + r.timber)
  assert.equal(b.people, a.people + r.change)
  assert.deepEqual(observe(w).forecasts?.[reserve ?? town(w).reserve], r)
  assert.ok(b.food >= 0 && b.people >= 1 && b.people <= town(next).housing)
  return { next, r }
}

test('E01 • a second fed turn at B2 buys one resident. New residents eat from next turn', () => {
  const a = resolve(opening(), orders('Brook'))
  const b = harvest(a).next
  const { next: c, r } = harvest(b)
  assert.equal(r.meals, 4)
  assert.equal(r.growthCost, 4)
  assert.deepEqual(c.home.stores, { people: 5, food: 7, timber: 8 })
  assert.equal(town(c).fedTurns, 0)
  const d = harvest(c)
  assert.equal(d.r.meals, 5)
  const e = harvest(d.next)
  assert.equal(e.r.reason, 'reserve')
  assert.equal(e.next.home.stores.food, 9)
  const f = harvest(e.next)
  assert.equal(f.next.home.stores.people, 6)
  assert.equal(f.next.home.stores.food, 6)
  f.next.home.stores.food = 100
  const g = harvest(harvest(f.next).next)
  assert.equal(g.r.reason, 'housing')
  assert.equal(g.next.home.stores.people, 6)
  assert.equal(g.next.home.stores.food, 100)
})

const route: Plan[][] = [
  ...[1, 3].map((x, i): Plan[] => [
    { actor: 'home', turn: i + 1, action: 'move', x, y: 3 },
    { actor: 'rival', turn: i + 1, action: 'hold' },
  ]),
  [
    { actor: 'home', turn: 3, action: 'found', name: 'Crossing' },
    { actor: 'rival', turn: 3, action: 'hold' },
  ],
]
test('E01 • D4 with a reserve stays at four. Spending it causes shortages on turns 7 and 8 then recovery', () => {
  const w = replay(route)
  const before = structuredClone(w)
  const safe = harvest(harvest(w).next)
  assert.equal(safe.next.home.stores.people, 4)
  assert.equal(safe.r.reason, 'reserve')
  const log = [...route]
  let state = w
  for (let i = 4; i <= 9; i++) {
    const reserve = i === 4 ? 0 : undefined
    log.push(quiet(state, reserve))
    const { next, r } = harvest(state, reserve)
    assert.equal(r.unmet, i === 7 || i === 8 ? 1 : 0)
    assert.equal(r.change, i === 5 ? 1 : i === 8 ? -1 : 0)
    assert.equal(r.recovered, i === 9)
    assert.equal(town(next).shortageTurns, i === 7 ? 1 : 0)
    assert.equal(town(next).reserve, 0)
    state = next
  }
  assert.deepEqual(w, before)
  assert.equal(state.home.stores.people, 4)
  assert.equal(state.home.stores.food, 0)
  assert.deepEqual(replay(log.map((batch) => [...batch].reverse())), state)
})
test('E01 • relief breaks the loss streak, and a shortage breaks the growth streak', () => {
  const w = resolve(opening(), orders('Brook'))
  for (const t of w.tiles) t.land = 'woods'
  w.home.stores.food = 4
  const a = harvest(w).next
  assert.equal(town(a).fedTurns, 1)
  const b = harvest(a).next
  assert.equal(town(b).fedTurns, 0)
  b.home.stores.food = 4
  const c = harvest(b)
  assert.ok(c.r.recovered)
  assert.equal(town(c.next).shortageTurns, 0)
  const d = harvest(c.next)
  assert.equal(d.next.home.stores.people, 4)
  let state = d.next
  for (let i = 0; i < 10; i++) state = harvest(state).next
  assert.equal(state.home.stores.people, 1)
})
test('E01 • invalid reserve changes, obsolete rules and stale turns leave the source intact', () => {
  const start = opening()
  assert.throws(() => resolve(start, quiet(start, 0)))
  const w = resolve(start, orders('Brook'))
  const saved = structuredClone(w)
  for (const bad of [-1, 2, 0.5, null, '0', false])
    assert.throws(() => resolve(w, quiet(w, bad as 0)))
  assert.throws(() => resolve({ ...w, version: 'exploration.1' }, quiet(w)))
  assert.throws(() => resolve(w, quiet(start)))
  assert.deepEqual(w, saved)
})

test('E01 • two towns resolve independently. A rival reserve choice is private', () => {
  const claims: Plan[] = [
    { actor: 'home', turn: 1, action: 'found', name: 'Haven' },
    { actor: 'rival', turn: 1, action: 'found', name: 'Tarn' },
  ]
  const w = resolve(opening(), claims)
  const safe = resolve(w, quiet(w))
  const risk = resolve(w, [
    { actor: 'rival', turn: 2, action: 'hold', reserve: 0 },
    { actor: 'home', turn: 2, action: 'hold' },
  ])
  const a = resolve(safe, quiet(safe))
  const b = resolve(risk, quiet(risk))
  assert.equal(a.rival.stores.people, 4)
  assert.equal(b.rival.stores.people, 5)
  assert.deepEqual(observe(a), observe(b))
  assert.equal(a.home.stores.people, 5)
  assert.equal(town(a).reserve, 1)
})
