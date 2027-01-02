import {
  economyTurn,
  type Accounts,
  type EconomicOrder,
  type Economy,
  type Levy,
} from './economy.ts'
import { rules, type Point, type Tile } from './terrain.ts'

export type Reserve = 0 | 1
export type Stores = { people: number; food: number; timber: number }
export type Town = Economy & {
  housing: number
  reserve: Reserve
  fedTurns: number
  shortageTurns: number
  lastUnmet: number
}
export type TownOrder = EconomicOrder & { reserve?: Reserve }
export function newTown(levy: Levy = rules.defaultLevy): Town {
  return {
    labour: 'growth',
    levy,
    market: false,
    housing: rules.housing,
    reserve: rules.defaultReserve,
    fedTurns: 0,
    shortageTurns: 0,
    lastUnmet: 0,
  }
}
export type Settlement = Point & { stores: Stores; town: Town }
type Reason = 'shortage' | 'loss' | 'housing' | 'waiting' | 'food' | 'reserve' | 'growth'

// Both planning and resolution use this transition. Only the opening workforce produces and eats.
export function previewTown(
  tiles: Tile[],
  site: Settlement,
  turn: number,
  accounts: Accounts,
  order: TownOrder,
) {
  return settlementTurn(tiles, site, turn, accounts, order).report
}
export function settlementTurn(
  tiles: Tile[],
  site: Settlement,
  turn: number,
  accounts: Accounts,
  order: TownOrder,
) {
  const { town, stores } = site
  const reserve = order.reserve === undefined ? town.reserve : order.reserve
  if (reserve !== 0 && reserve !== 1) throw Error('Choose a town reserve of zero or one turn.')
  const economy = economyTurn(tiles, site, accounts, order)
  const { jobs, harvest, timber, timberUsed } = economy
  const need = stores.people * rules.meal
  const meals = Math.min(need, stores.food + harvest)
  const unmet = need - meals
  const afterMeals = stores.food + harvest - meals
  const recovered = town.lastUnmet > 0 && !unmet
  let shortageTurns = unmet ? town.shortageTurns + 1 : 0
  let fedTurns = unmet ? 0 : Math.min(rules.fedForGrowth, town.fedTurns + 1)
  const reserveTarget = (stores.people + 1) * rules.meal * reserve
  let reason: Reason
  let change = 0
  if (unmet) {
    if (shortageTurns === rules.shortagesForLoss) {
      if (stores.people > rules.minResidents) change = -1
      shortageTurns = 0
    }
    reason = change ? 'loss' : 'shortage'
  } else if (stores.people >= town.housing) reason = 'housing'
  else if (fedTurns < rules.fedForGrowth) reason = 'waiting'
  else if (afterMeals < rules.growthCost) reason = 'food'
  else if (afterMeals - rules.growthCost < reserveTarget) reason = 'reserve'
  else {
    reason = 'growth'
    change = 1
    fedTurns = 0
  }
  const growthCost = change === 1 ? rules.growthCost : 0
  const nextStores = {
    people: stores.people + change,
    food: afterMeals - growthCost,
    timber: stores.timber + timber - timberUsed,
  }
  const nextTown: Town = {
    ...town,
    labour: structuredClone(economy.labour),
    levy: economy.levy,
    market: town.market || !!order.buildMarket,
    reserve,
    fedTurns,
    shortageTurns,
    lastUnmet: unmet,
  }
  const report = {
    kind: 'harvest' as const,
    turn,
    ...economy,
    mealsNeeded: need,
    meals,
    unmet,
    study: jobs.researchers,
    practice: Number(harvest >= need),
    reserve,
    reason,
    recovered,
    change,
    growthCost,
    openingFood: stores.food,
    closingFood: nextStores.food,
    openingPeople: stores.people,
    closingPeople: nextStores.people,
    nextDemand: nextStores.people * rules.meal,
    willLoseNextShortage:
      shortageTurns === rules.shortagesForLoss - 1 && nextStores.people > rules.minResidents,
  }
  return { stores: nextStores, town: nextTown, report }
}
export type Harvest = ReturnType<typeof settlementTurn>['report']
