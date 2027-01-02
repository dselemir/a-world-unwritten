import { generate, observe, resolve } from '../engine/index.ts'
import assert from 'node:assert/strict'
// Check connectivity and local food separately from the generator.
const totals = () =>
  [0, 1].map((reserve) => ({
    reserve,
    turns: 0,
    births: 0,
    losses: 0,
    recoveries: 0,
    missed: 0,
    residentTurns: 0,
  }))
const settled = totals(),
  travelled = totals()
let exhausted = 0
let contacts = 0,
  largest = 0,
  worst,
  recoveries = 0
for (let i = 0; i < 200; i++) {
  let w = generate('trial-' + i)
  if (w.rejected.length > largest) {
    largest = w.rejected.length
    worst = i
  }
  const d = (p, q) => Math.abs(p.x - q.x) + Math.abs(p.y - q.y)
  for (const s of [w.home, w.rival]) {
    const food = w.tiles
      .filter((t) => d(t, s) <= 1)
      .map((t) => (t.land === 'plain' ? 2 : t.land === 'fertile' ? 3 : 0))
      .sort()
      .reverse()
    assert.ok(food[0] + food[1] >= 4)
    const land = w.tiles.filter((t) => t.land !== 'water' && t.land !== 'peak')
    const visited = new Set()
    const q = [s]
    for (const p of q)
      for (const t of land)
        if (d(p, t) === 1 && !visited.has(t)) {
          visited.add(t)
          q.push(t)
        }
    assert.ok(q.some((t) => t.land === 'woods'))
    assert.ok(visited.size === land.length)
  }
  const commit = (order) => {
    w = resolve(w, [
      { actor: 'home', turn: w.turn, ...order },
      { actor: 'rival', turn: w.turn, action: 'hold' },
    ])
  }
  const start = w
  for (let n = 0; n < 24; n++) {
    const v = observe(w)
    if (v.options.length === 0) {
      assert.equal(v.restriction, null)
      break
    }
    const t = v.options[(n * 17 + i * 7) % v.options.length]
    if (!w.home.stores.food) recoveries++
    commit({ action: 'move', x: t.x, y: t.y })
    assert.equal(w.home.stores.food, Math.max(0, 7 - n))
  }
  if (observe(w).contact) contacts++
  if (!w.home.stores.food) exhausted++
  // Vary travel independently of the reserve choice using paired starting seeds.
  const walked = w
  for (const [location, policies] of [
    [walked, travelled],
    [start, settled],
  ]) {
    w = location
    commit({ action: 'found', name: 'Test' })
    const first = w
    for (const reserve of [1, 0]) {
      w = first
      const totals = policies[reserve]
      for (let turn = 0; turn < 20; turn++) {
        const before = w.home.stores
        const preview = observe(w).forecasts[reserve]
        commit(turn === 0 ? { action: 'hold', reserve } : { action: 'hold' })
        const report = w.reports.at(-1)
        const after = w.home.stores
        assert.deepEqual(report, preview)
        assert.equal(after.food, before.food + report.harvest - report.meals - report.growthCost)
        assert.equal(report.meals + report.unmet, before.people)
        assert.equal(after.timber, before.timber + report.timber)
        assert.equal(after.people, before.people + report.change)
        assert.ok(after.food >= 0 && after.people >= 1 && after.people <= 6)
        assert.equal(w.accounts.treasury + w.accounts.domestic, 24)
        totals.turns++
        totals.residentTurns += before.people
        totals.births += Number(report.change > 0)
        totals.losses += Number(report.change < 0)
        totals.recoveries += Number(report.recovered)
        totals.missed += report.unmet
      }
    }
  }
}
console.log({ largest, worst, contacts, recoveries, exhausted, settled, travelled })

// Prefer eastward movement, using only observed routes.
let hits = 0
for (let i = 0; i < 200; i++) {
  let w = generate('trial-' + i)
  const lat = w.home.y
  for (let t = 1; t <= 8; t++) {
    let v = observe(w)
    if (!v.options.length) break
    let score = (p) => 3 * p.x - Math.abs(p.y - lat)
    const { x, y } = v.options.sort((a, b) => score(b) - score(a))[0]
    w = resolve(w, [
      { actor: 'home', action: 'move', turn: t, x, y },
      { actor: 'rival', turn: t, action: 'hold' },
    ])
    if (observe(w).contact) {
      hits++
      break
    }
  }
}
console.log({ eastwardContacts: hits })
await import('./economy-trials.mjs')
