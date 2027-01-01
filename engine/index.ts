import {
  assess,
  candidate,
  distance,
  draw,
  key,
  point,
  rules,
  same,
  type Point,
  type Field,
  type Tile,
} from './terrain.ts'
import { forecast, routes, siteReason, survey, type Memory, type Route } from './travel.ts'
import {
  newTown,
  settlementTurn,
  type Town,
  type Harvest,
  type Stores,
  type Reserve,
} from './settlement.ts'
export { rules, type Tile, type Reserve }
export type Actor = 'home' | 'rival'
export type Outlook = 'commercial' | 'scholarly' | 'agricultural' | 'engineering'
const actors = ['home', 'rival'] as const
type Site = {
  nation: string
  x: number
  y: number
  name: string
  stores: Stores
} & ({ kind: 'expedition' } | { kind: 'town'; town: Town })
export type Plan = { actor: Actor; turn: number } & (
  | { action: 'move'; x: number; y: number }
  | { action: 'found'; name: string }
  | { action: 'hold'; reserve?: Reserve }
)
type Report =
  | { turn: number; kind: 'travel'; route: Route; ration: number; blocked: boolean }
  | { turn: number; kind: 'claim'; ration: number }
  | { turn: number; kind: 'contact'; at: Point }
  | { turn: number; kind: 'founded'; name: string; ration: number }
  | Harvest
export type World = {
  seed: string
  width: number
  height: number
  generated: boolean
  outlooks: Record<Actor, Outlook>
  rejected: string[]
  memory: Record<Actor, Memory>
  draws: { key: string; winner: string }[]
  version: string
  schema: number
  turn: number
  tiles: Tile[]
  home: Site
  rival: Site
  accounts: { treasury: number; domestic: number }
  research: { cultivation: number; exchange: number }
  policy: { focus: 'growth'; goal: 'cultivation'; levy: 0 }
  reports: Report[]
}
export function opening(): World {
  const land = { p: 'plain', f: 'fertile', r: 'ridge', w: 'woods' } as const
  const terrain = ['rpwpp', 'pfwpw', 'wfppr', 'ppppp', 'wwppp']
  return initialise(
    rules.seed,
    {
      tiles: terrain.flatMap((row, y) =>
        [...row].map((c, x) => ({ x, y, land: land[c as keyof typeof land] })),
      ),
      home: { x: 1, y: 1 },
      rival: { x: 4, y: 4 },
    },
    false,
    [],
    ['commercial', 'scholarly'],
  )
}
function initialise(
  seed: string,
  field: Field,
  generated: boolean,
  rejected: string[],
  outlooks: [Outlook, Outlook],
): World {
  const expedition = (p: Point, name: string, nation: string): Site => ({
    nation,
    ...point(p),
    kind: 'expedition',
    name,
    stores: { ...rules.cargo },
  })
  const home = expedition(field.home, 'Expedition', 'alder'),
    rival = expedition(field.rival, 'Far expedition', 'tarn')
  const blank = { tiles: [], contact: null }
  return {
    seed,
    generated,
    rejected,
    draws: [],
    outlooks: { home: outlooks[0], rival: outlooks[1] },
    width: generated ? rules.width : rules.size,
    height: generated ? rules.height : rules.size,
    version: rules.id,
    schema: rules.schema,
    turn: 1,
    tiles: field.tiles,
    home,
    rival,
    memory: {
      home: survey(blank, field.tiles, home, rival, 1),
      rival: survey(blank, field.tiles, rival, home, 1),
    },
    accounts: { treasury: 12, domestic: 12 },
    research: {
      cultivation: Number(outlooks[0] === 'agricultural'),
      exchange: Number(outlooks[0] === 'commercial'),
    },
    policy: { focus: 'growth', goal: 'cultivation', levy: 0 },
    reports: [],
  }
}

export function generate(
  seed: string,
  outlooks: [Outlook, Outlook] = ['commercial', 'scholarly'],
): World {
  if (!/^[a-zA-Z0-9_-]{1,24}$/.test(seed))
    throw Error('Use 1–24 letters, digits, underscores or hyphens.')
  const rejected: string[] = []
  for (let i = 0; i < rules.attempts; i++) {
    const field = candidate(seed, i)
    const reason = assess(field)
    if (!reason) return initialise(seed, field, true, rejected, outlooks)
    rejected.push(reason)
  }
  throw Error('No suitable starting positions. Try a different seed.')
}

export function preview(world: World) {
  const { stores, kind } = world.home
  if (kind !== 'expedition') return null
  const cost = Math.min(rules.ration, stores.food)
  return { ...stores, cost, food: stores.food - cost }
}

function knowledge(w: World, actor: Actor) {
  return survey(w.memory[actor], w.tiles, w[actor], w[actor === 'home' ? 'rival' : 'home'], w.turn)
}
// Return only the nation's records and previews computed from those records.
export function observe(w: World) {
  const memory = knowledge(w, 'home')
  const { home, turn } = w
  const here = memory.tiles.find((t) => same(t, home))!
  const options = home.kind === 'town' ? [] : routes(memory, home, home.stores.food, turn)
  return structuredClone({
    turn,
    home,
    accounts: w.accounts,
    policy: w.policy,
    reports: w.reports,
    research: w.research,
    preview: preview(w),
    forecasts:
      home.kind === 'town'
        ? {
            0: settlementTurn(memory.tiles, home, turn, 0).report,
            1: settlementTurn(memory.tiles, home, turn, 1).report,
          }
        : null,
    ...memory,
    seed: w.seed,
    generated: w.generated,
    width: w.width,
    height: w.height,
    restriction: siteReason(here, memory.contact),
    options,
    sites: memory.tiles.map((t) => ({
      ...point(t),
      estimate: forecast(memory, t, home.stores.people, w.width, w.height),
    })),
  })
}
export type View = ReturnType<typeof observe>
export function orders(name?: string): Plan[] {
  const turn = name === undefined ? 2 : 1
  return [
    name === undefined
      ? { actor: 'home', turn, action: 'hold' }
      : { actor: 'home', turn, action: 'found', name },
    { actor: 'rival', turn, action: 'hold' },
  ]
}

function validate(w: World, plans: readonly Plan[]) {
  if (w.version !== rules.id || w.schema !== rules.schema) throw Error('Incompatible rules.')
  if (plans.some((p) => p.turn !== w.turn)) throw Error('Stale turn.')
  if (plans.length !== actors.length || actors.some((a) => !plans.some((p) => p.actor === a)))
    throw Error('One plan per nation is required.')
  const moves: Partial<Record<Actor, Route>> = {}
  for (const plan of plans) {
    const a = plan.actor,
      site = w[a]
    if (
      'reserve' in plan &&
      plan.reserve !== undefined &&
      (plan.action !== 'hold' || site.kind !== 'town' || (plan.reserve !== 0 && plan.reserve !== 1))
    )
      throw Error('Choose a town reserve of zero or one turn.')
    if (plan.action === 'hold') continue
    if (site.kind === 'town') throw Error('Town already founded.')
    const m = knowledge(w, a)
    if (plan.action === 'move') {
      const route = routes(m, site, site.stores.food, w.turn).find((t) => same(t, plan))
      if (!route) throw Error('Choose an available route.')
      moves[a] = route
    } else if (plan.action === 'found') {
      const issue = siteReason(
        m.tiles.find((t) => same(t, site))!,
        m.contact,
      )
      if (issue) throw Error(issue)
      if (
        typeof plan.name !== 'string' ||
        !plan.name.trim() ||
        plan.name.length > rules.nameLimit ||
        /[\u0000-\u001f\u007f]/u.test(plan.name)
      )
        throw Error('Choose a valid town name.')
    } else throw Error('Unknown order.')
  }
  return moves
}
function lottery(w: World, event: string, locations: Point[]) {
  const label = JSON.stringify([w.seed, w.turn, event, locations.map(key).sort((a, b) => a - b)])
  const candidates = [...actors].sort((a, b) => (w[a].nation < w[b].nation ? -1 : 1))
  const winner = candidates[draw(label) % candidates.length]!
  w.draws.push({ key: label, winner: w[winner].nation })
  return winner
}

export function resolve(world: World, plans: readonly Plan[]): World {
  const moves = validate(world, plans)
  const w = structuredClone(world)
  const turn = w.turn
  const claims =
    plans.every((p) => p.action === 'found') && distance(w.home, w.rival) < rules.separation
  const winner = claims ? lottery(w, 'claim', [w.home, w.rival]) : null
  const collision = moves.home?.path.find((t) => moves.rival?.path.some((u) => same(t, u)))
  const passage = collision ? lottery(w, 'passage', [collision]) : null
  for (const actor of actors) {
    const plan = plans.find((p) => p.actor === actor)!
    const site = w[actor]
    if (plan.action === 'hold') {
      if (site.kind === 'town') {
        const { stores, town, report } = settlementTurn(
          w.tiles,
          site,
          turn,
          plan.reserve ?? site.town.reserve,
        )
        site.stores = stores
        site.town = town
        if (actor === 'home') {
          w.research[w.policy.goal] += report.study + report.practice
          w.reports.push(report)
        }
      }
      continue
    }
    const ration = Math.min(site.stores.food, rules.ration)
    site.stores.food -= ration
    if (plan.action === 'found') {
      if (winner && winner !== actor) {
        if (actor === 'home') w.reports.push({ turn, kind: 'claim', ration })
        continue
      }
      const name = plan.name.trim()
      w[actor] = { ...site, kind: 'town', town: newTown(), name }
      if (actor === 'home') w.reports.push({ turn, kind: 'founded', name, ration })
    } else {
      const route = moves[actor]!
      const blocked = !!passage && passage !== actor
      if (!blocked) Object.assign(site, point(route))
      if (actor === 'home') w.reports.push({ turn, kind: 'travel', route, ration, blocked })
    }
  }
  w.turn++
  for (const actor of actors) {
    const other = actor === 'home' ? 'rival' : 'home'
    const old = knowledge(world, actor)
    w.memory[actor] = survey(old, w.tiles, w[actor], w[other], w.turn)
    if (actor === 'home' && !old.contact && w.memory.home.contact)
      w.reports.push({ turn, kind: 'contact', at: point(w.rival) })
  }
  return w
}
export function replay(log: readonly Plan[][], start: World = opening()): World {
  return log.reduce<World>((w, plans) => resolve(w, plans), start)
}
