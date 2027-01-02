import assert from 'node:assert/strict'
import { generate, orders, resolve, observe } from '../engine/index.ts'
import { priorities, workforce } from '../engine/economy.ts'
import { previewTown } from '../engine/settlement.ts'

// A player who checks the available jobs every turn. Feed the town from the fields,
// then prefer the merchant and research to timber. Only use the visible view.
function manual(v, buildMarket) {
  const { home } = v
  const { limits } = workforce(v.tiles, home, home.town.market, v.accounts.domestic)
  let remaining = home.stores.people - Number(buildMarket)
  const counts = {}
  for (const role of ['farmers', 'merchants', 'researchers', 'woodcutters']) {
    counts[role] = Math.min(limits[role], remaining)
    remaining -= counts[role]
  }
  return counts
}
const totals = {}
for (let seed = 0; seed < 200; seed++) {
  const town = resolve(generate('trial-' + seed), orders('Trial'))
  for (const [focus, levy, reserve] of [
    ...Object.keys(priorities).map((f) => [f, 0, 1]),
    ['manual', 0, 1],
    ['commerce', 1, 1],
    ['commerce', 2, 1],
    ['commerce', 0, 0],
  ]) {
    const key = focus + ' / levy ' + levy + ' / reserve ' + reserve
    const row = (totals[key] ??= {
      turns: 0,
      idle: 0,
      worked: 0,
      missed: 0,
      wood: 0,
      study: 0,
      exchange: 0,
      empty: 0,
      levied: 0,
    })
    let w = town
    for (let i = 0; i < 40; i++) {
      const v = observe(w)
      const buildMarket = i === 0
      const order =
        focus === 'manual'
          ? { labour: manual(v, buildMarket), levy, reserve, buildMarket }
          : i === 0
            ? { labour: focus, levy, reserve, buildMarket }
            : {}
      const forecast = previewTown(v.tiles, v.home, v.turn, v.accounts, order)
      const next = resolve(w, [
        { actor: 'home', turn: w.turn, action: 'hold', ...order },
        { actor: 'rival', turn: w.turn, action: 'hold' },
      ])
      const r = next.reports.at(-1)
      assert.deepEqual(r, forecast)
      const worked = Object.values(r.jobs).reduce((sum, n) => sum + n, 0)
      assert.equal(worked + r.idle, w.home.stores.people)
      assert.equal(next.accounts.domestic, w.accounts.domestic - r.collected + r.paid)
      assert.equal(next.accounts.treasury, w.accounts.treasury + r.collected - r.paid)
      assert.equal(r.collected, worked ? Math.min(levy, w.accounts.domestic) : 0)
      assert.equal(next.home.stores.timber, w.home.stores.timber + r.timber - r.timberUsed)
      assert.equal(next.home.stores.food, w.home.stores.food + r.harvest - r.meals - r.growthCost)
      assert.equal(next.home.stores.people, w.home.stores.people + r.change)
      assert.equal(r.paid, i === 0 ? 2 : 0)
      assert.ok(
        Math.min(
          next.accounts.domestic,
          next.accounts.treasury,
          next.home.stores.timber,
          next.home.stores.food,
        ) >= 0,
      )
      row.turns++
      row.worked += worked
      row.idle += r.idle
      row.missed += r.unmet
      row.wood += r.timber
      row.study += r.study
      row.exchange += r.exchange
      row.empty += Number(!next.accounts.domestic)
      row.levied += r.collected
      w = next
    }
  }
}
console.table(totals)
