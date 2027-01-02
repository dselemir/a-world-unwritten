import { resources, rules, type Point, type Tile } from './terrain.ts'

export type Accounts = { treasury: number; domestic: number }
export type Levy = (typeof rules.levies)[number]
export const roles = ['farmers', 'woodcutters', 'researchers', 'merchants'] as const
export type Workers = Record<(typeof roles)[number], number>
export const priorities = {
  growth: roles,
  construction: ['woodcutters', 'farmers', 'researchers', 'merchants'],
  commerce: ['merchants', 'farmers', 'woodcutters', 'researchers'],
  research: ['researchers', 'farmers', 'woodcutters', 'merchants'],
} as const
export type Labour = keyof typeof priorities | Workers
export type EconomicOrder = {
  labour?: Labour
  levy?: Levy
  buildMarket?: boolean
  relief?: boolean
}
export type Economy = { market: boolean; labour: Labour; levy: Levy }

export function workforce(tiles: Tile[], at: Point, market: boolean, domestic: number) {
  const { fields, woods } = resources(tiles, at)
  return {
    fields,
    limits: {
      farmers: fields.length,
      woodcutters: Number(woods),
      researchers: 1,
      merchants: Number(market && domestic > 0),
    },
  }
}
export function marketBlock(market: boolean, timber: number, treasury: number) {
  if (market) return 'The town already has a market stall.'
  if (timber < rules.market.timber) return 'The stall needs more timber in store.'
  if (treasury < rules.market.coins) return 'The stall needs more coins in the opening treasury.'
  return null
}

export function economyTurn(
  tiles: Tile[],
  site: Point & { town: Economy; stores: { timber: number; people: number } },
  accounts: Accounts,
  order: EconomicOrder,
) {
  const { town, stores } = site
  const { fields, limits } = workforce(tiles, site, town.market, accounts.domestic)
  const levy = order.levy === undefined ? town.levy : order.levy
  if (!rules.levies.includes(levy)) throw Error('Choose a levy of zero, one or two coins.')
  const { buildMarket = false, relief = false } = order
  if (
    typeof relief !== 'boolean' ||
    (relief && (!town.market || accounts.domestic !== 0 || accounts.treasury < rules.reliefCoins))
  )
    throw Error('Relief needs a closed market, no domestic funds and enough treasury coins.')
  if (typeof buildMarket !== 'boolean') throw Error('Invalid construction order.')
  if (buildMarket) {
    const reason = marketBlock(town.market, stores.timber, accounts.treasury)
    if (reason) throw Error(reason)
  }
  const builders = buildMarket ? rules.market.workers : 0
  let idle = stores.people - builders
  if (idle < 0) throw Error('No builder available.')
  const labour = order.labour === undefined ? town.labour : order.labour
  const jobs = { farmers: 0, woodcutters: 0, researchers: 0, merchants: 0, builders }
  let unfilled = 0
  if (typeof labour === 'string') {
    if (!Object.hasOwn(priorities, labour)) throw Error('Unknown labour priority.')
    // Cover meals from fields first, then assign any remaining workers by priority.
    let food = 0
    for (const amount of fields) {
      if (!idle || food >= stores.people * rules.meal) break
      food += amount
      jobs.farmers++
      idle--
    }
    for (const role of priorities[labour]) {
      const n = Math.min(idle, limits[role] - jobs[role])
      jobs[role] += n
      idle -= n
    }
  } else {
    if (
      !labour ||
      typeof labour !== 'object' ||
      Array.isArray(labour) ||
      Object.keys(labour).length !== roles.length
    )
      throw Error('Choose a count for every job.')
    for (const role of roles) {
      const n = labour[role]
      if (
        !Object.hasOwn(labour, role) ||
        !Number.isSafeInteger(n) ||
        n < 0 ||
        n > (role === 'merchants' ? Number(town.market) : limits[role])
      )
        throw Error('Invalid number of ' + role + '.')
      jobs[role] = Math.min(n, limits[role], idle)
      idle -= jobs[role]
      unfilled += n - jobs[role]
    }
    // Existing assignments may be unfillable after losses or market closure.
    if (order.labour !== undefined && unfilled)
      throw Error('Release unavailable workers before assigning jobs.')
    if (buildMarket && unfilled) throw Error('Release a worker for construction.')
  }
  const harvest = fields.slice(0, jobs.farmers).reduce<number>((total, n) => total + n, 0)
  const timber = jobs.woodcutters * rules.yield.woods
  const paid = buildMarket ? rules.market.coins : relief ? rules.reliefCoins : 0
  const timberUsed = buildMarket ? rules.market.timber : 0
  const collected = idle < stores.people ? Math.min(levy, accounts.domestic) : 0
  const closing = {
    treasury: accounts.treasury + collected - paid,
    domestic: accounts.domestic - collected + paid,
  }
  return {
    jobs,
    idle,
    unfilled,
    harvest,
    timber,
    timberUsed,
    paid,
    collected,
    levy,
    closing,
    exchange: jobs.merchants * rules.market.insight,
    labour: structuredClone(labour),
  }
}
