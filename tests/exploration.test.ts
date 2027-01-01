import test from 'node:test'
import { newTown } from '../engine/settlement.ts'
import assert from 'node:assert/strict'
import {
  opening,
  generate,
  observe,
  resolve,
  replay,
  type Plan,
  type World,
} from '../engine/index.ts'
import { assess, candidate } from '../engine/terrain.ts'

function walk(w: World, x: number, y: number): Plan[] {
  return [
    { actor: 'home', turn: w.turn, action: 'move', x, y },
    { actor: 'rival', turn: w.turn, action: 'hold' },
  ]
}
test('W01 • B2 to B4 crosses two clear plots. B5 costs a full turn and B2 becomes a dated report', () => {
  const a = opening()
  assert.throws(() => resolve(a, walk(a, 1, 4)))
  assert.throws(() => resolve(a, walk(a, 3, 1))) // C2 is wooded
  const b = resolve(a, walk(a, 1, 3))
  assert.equal(b.home.stores.food, 7)
  assert.equal(observe(b).tiles.find((t) => t.x === 1 && t.y === 4)?.land, 'woods')
  assert.equal(observe(b).options.find((t) => t.x === 1 && t.y === 4)?.cost, 2)
  const c = resolve(b, walk(b, 1, 4))
  assert.equal(c.home.stores.food, 6)
  assert.equal(observe(c).tiles.find((t) => t.x === 1 && t.y === 1)?.seen, 2)
  assert.deepEqual(c, replay([walk(a, 1, 3), walk(b, 1, 4)]))
})
test('W01 • D4 reveals the E5 expedition, leaving dates the sighting and hides subsequent changes', () => {
  const b = resolve(opening(), walk(opening(), 1, 3))
  assert.equal(observe(b).contact, null)
  const c = resolve(b, walk(b, 3, 3))
  assert.deepEqual(observe(c).contact, { x: 4, y: 4, kind: 'expedition', seen: 3 })
  const d = resolve(c, walk(c, 1, 3))
  const v = observe(d)
  assert.deepEqual(v.contact, observe(c).contact)
  d.rival = { ...d.rival, kind: 'town', town: newTown() }
  d.rival.stores.timber = 500
  d.tiles.find((t) => t.x === 4 && t.y === 4)!.land = 'woods'
  assert.deepEqual(observe(d), v)
})
test('W02 • outlooks leave the same connected world and both starts viable', () => {
  for (let i = 0; i < 40; i++) {
    const seed = 'vale-' + i
    const a = generate(seed),
      b = generate(seed, ['scholarly', 'commercial'])
    assert.deepEqual(a, generate(seed))
    assert.deepEqual(a.tiles, b.tiles)
    assert.notDeepEqual(a.outlooks, b.outlooks)
    assert.equal(assess(a), null)
    assert.equal(a.tiles.length, 384)
    assert.ok(observe(a).options.length > 0)
    assert.equal(observe(a).contact, null)
  }
})
test('W03 • competing founders two steps apart pay one ration each, independent of plan order', () => {
  const w = opening()
  Object.assign(w.rival, { x: 1, y: 3 })
  const claims: Plan[] = [
    { actor: 'home', turn: 1, action: 'found', name: 'Haven' },
    { actor: 'rival', turn: 1, action: 'found', name: 'Tarn' },
  ]
  const next = resolve(w, claims)
  assert.deepEqual(next, resolve(w, claims.reverse()))
  assert.equal([next.home, next.rival].filter((s) => s.kind === 'town').length, 1)
  assert.deepEqual(next.home.stores, { food: 7, people: 4, timber: 4 })
  assert.deepEqual(next.rival.stores, next.home.stores)
  assert.equal(next.draws.length, 1)
})

test('W02 • rejected starts are reproducible and retries stay out of the player report', () => {
  assert.equal(assess(candidate('vale-0')), 'rival needs clear ground')
  assert.equal(assess(candidate('vale-2')), 'disconnected land')
  assert.equal(assess(candidate('trial-568')), 'contact would exhaust travel rations')
  const w = generate('vale-0')
  assert.equal(w.rejected.length, 7)
  assert.equal(w.rejected[0], 'rival needs clear ground')
  assert.deepEqual(w.tiles, candidate('vale-0', 7).tiles)
  assert.ok(!('rejected' in observe(w)))
})
test('W01 • last ration on rough ground allows recovery but no free scouting from clear ground', () => {
  const initial = opening()
  initial.home.stores.food = 1
  const stranded = resolve(initial, walk(initial, 2, 1))
  assert.equal(stranded.home.stores.food, 0)
  assert.throws(() => resolve(stranded, walk(stranded, 2, 0)))
  const clear = resolve(stranded, walk(stranded, 1, 1))
  assert.equal(observe(clear).options.length, 0)
  assert.equal(clear.home.stores.food, 0)
  const settled = resolve(clear, [
    { actor: 'home', action: 'found', name: 'Ash', turn: 3 },
    { actor: 'rival', action: 'hold', turn: 3 },
  ])
  assert.equal(settled.home.kind, 'town')
  assert.equal(settled.home.stores.food, 0)
})
test('W01 • routes cannot enter water, peaks or occupied land, and partial estimates exclude hidden yields', () => {
  const w = opening()
  w.tiles.find((t) => t.x === 0 && t.y === 1)!.land = 'water'
  w.tiles.find((t) => t.x === 1 && t.y === 0)!.land = 'peak'
  Object.assign(w.rival, { x: 1, y: 2 })
  for (const [x, y] of [
    [0, 1],
    [1, 0],
    [1, 2],
  ] as const)
    assert.throws(() => resolve(w, walk(w, x, y)))
  const v = observe(w)
  const hidden = w.tiles.find((t) => t.x === 3 && t.y === 2)!
  hidden.land = 'fertile'
  assert.deepEqual(observe(w), v)
  assert.ok(v.sites.find((t) => t.x === 2 && t.y === 2)?.estimate?.partial)
})
test('W03 • swapping seats preserves the winning nation and losing founders cannot immediately retry', () => {
  const w = opening()
  Object.assign(w.rival, { x: 1, y: 3 })
  const claims: Plan[] = [
    { actor: 'home', turn: 1, action: 'found', name: 'Haven' },
    { actor: 'rival', turn: 1, action: 'found', name: 'Tarn' },
  ]
  const swapped = {
    ...w,
    home: w.rival,
    rival: w.home,
    memory: { home: w.memory.rival, rival: w.memory.home },
  }
  const a = resolve(w, claims)
  const b = resolve(swapped, claims)
  assert.equal(a.home.kind, b.rival.kind)
  assert.equal(a.rival.kind, b.home.kind)
  const loser = a.home.kind === 'town' ? b : a
  assert.throws(() =>
    resolve(loser, [
      { actor: 'home', turn: 2, action: 'found', name: 'Again' },
      { actor: 'rival', turn: 2, action: 'hold' },
    ]),
  )
})
