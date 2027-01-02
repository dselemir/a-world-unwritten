import test from 'node:test'
import assert from 'node:assert/strict'
import { opening, resolve, observe, orders, replay, preview, type Plan } from '../engine/index.ts'

test('F01 • preview is free, founding transfers the expedition and costs one ration', () => {
  const w = opening(),
    before = structuredClone(w)
  assert.deepEqual(preview(w), { cost: 1, people: 4, food: 7, timber: 4 })
  const next = resolve(w, orders('Haven'))
  assert.deepEqual(w, before)
  assert.equal(next.turn, 2)
  assert.equal(next.home.kind, 'town')
  assert.equal(next.home.name, 'Haven')
  assert.deepEqual([next.home.x, next.home.y], [1, 1])
  assert.deepEqual(next.home.stores, { people: 4, food: 7, timber: 4 })
  assert.deepEqual(next.accounts, { treasury: 12, domestic: 12 })
  assert.deepEqual(next.reports, [{ turn: 1, kind: 'founded', name: 'Haven', ration: 1 }])
  assert.deepEqual(next.research, { cultivation: 0, exchange: 1 })
  assert.deepEqual(next.rival, w.rival)
})

test('F02 • quiet turn feeds four, harvests six, gathers two timber, learns twice', () => {
  const w = resolve(opening(), orders('Haven'))
  const next = resolve(w, orders())
  assert.deepEqual(next.home.stores, { people: 4, food: 9, timber: 6 })
  assert.deepEqual(next.accounts, w.accounts)
  assert.deepEqual(next.policy, w.policy)
  assert.equal(next.home.kind, 'town')
  assert.equal(next.home.town.fedTurns, 1)
  assert.deepEqual(next.research, { cultivation: 2, exchange: 1 })
  assert.deepEqual(next.reports[1], {
    turn: 2,
    kind: 'harvest',
    jobs: { farmers: 2, woodcutters: 1, researchers: 1, merchants: 0, builders: 0 },
    idle: 0,
    unfilled: 0,
    paid: 0,
    collected: 0,
    levy: 0,
    closing: { treasury: 12, domestic: 12 },
    exchange: 0,
    labour: 'growth',
    timberUsed: 0,
    harvest: 6,
    meals: 4,
    timber: 2,
    study: 1,
    practice: 1,
    mealsNeeded: 4,
    unmet: 0,
    reserve: 1,
    reason: 'waiting',
    recovered: false,
    change: 0,
    growthCost: 0,
    openingFood: 7,
    closingFood: 9,
    openingPeople: 4,
    closingPeople: 4,
    nextDemand: 4,
    willLoseNextShortage: false,
  })
  assert.equal(next.turn, 3)
})

test('F03 • replay and seat order are invariant, failed orders do not mutate state', () => {
  const w = opening()
  const a = orders('Haven'),
    b = orders()
  const founded = resolve(w, a)
  assert.deepEqual(replay([a, b]), replay([[...a].reverse(), [...b].reverse()]))
  assert.deepEqual(replay([a, b]), resolve(founded, b))
  for (const [state, plans] of [
    [w, [...a, a[0]!]],
    [w, orders(' ')],
    [founded, a],
    [founded, a.map((order) => ({ ...order, turn: 2 }))],
    [w, [{ actor: 'other', turn: 1, action: 'hold' }]],
    [w, []],
    [w, b],
    [replay([a, b]), b],
  ] as [typeof w, Plan[]][]) {
    const saved = structuredClone(state)
    assert.throws(() => resolve(state, plans))
    assert.deepEqual(state, saved)
  }
})

test('F03 • changing hidden terrain or the unseen rival cannot change the public view', () => {
  for (const w of [opening(), replay([orders('Haven')]), replay([orders('Haven'), orders()])]) {
    const v = observe(w)
    assert.equal(v.tiles.length, 11)
    assert.ok(v.tiles.every((t) => Math.abs(t.x - 1) + Math.abs(t.y - 1) <= 2))
    assert.ok(!('rival' in v))
    assert.ok(!('rivalAccounts' in v))
    const altered = structuredClone(w)
    altered.rival.stores.food = 35
    altered.tiles.find((t) => t.x === 4 && t.y === 4)!.land = 'woods'
    assert.deepEqual(observe(altered), v)
    v.home.stores.food = 500
    assert.notEqual(w.home.stores.food, 500)
  }
})
