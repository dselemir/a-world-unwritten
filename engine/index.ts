// Only the authored opening is enabled. No clock, DOM or ambient randomness.
export const rules = {
  id: 'first-turn.1',
  schema: 1,
  seed: 'alder-vale',
  size: 5,
  sight: 2,
  ration: 1,
  meal: 1,
  yield: { plain: 2, fertile: 3, woods: 2, ridge: 0 },
  maxFarmers: 2,
  researchGoal: 6,
  nameLimit: 24,
  cargo: { people: 4, food: 8, timber: 4 },
} as const
export type Tile = { x: number; y: number; land: keyof typeof rules.yield }
type Stores = { people: number; food: number; timber: number }
type Site = { x: number; y: number; kind: 'town' | 'expedition'; name: string; stores: Stores }
export type Plan = { actor: 'home' | 'rival'; turn: number } & (
  { action: 'found'; name: string } | { action: 'hold' }
)
type Report =
  | { turn: number; kind: 'founded'; name: string; ration: number }
  | {
      turn: number
      kind: 'harvest'
      jobs: { farmers: number; woodcutters: number; researchers: number }
      harvest: number
      meals: number
      timber: number
      study: number
      practice: number
    }
export type World = {
  seed: string
  version: string
  schema: number
  turn: number
  tiles: Tile[]
  home: Site
  rival: Site
  accounts: { treasury: number; domestic: number }
  research: { cultivation: number; exchange: number }
  policy: { focus: 'growth'; goal: 'cultivation'; levy: 0 }
  fedTurns: number
  reports: Report[]
}
export function opening(): World {
  const land = { p: 'plain', f: 'fertile', r: 'ridge', w: 'woods' } as const
  const terrain = ['rpwpp', 'pfwpw', 'wfppr', 'ppppp', 'wwppp']
  return {
    seed: rules.seed,
    version: rules.id,
    schema: rules.schema,
    turn: 1,
    tiles: terrain.flatMap((row, y) =>
      [...row].map((c, x) => ({ x, y, land: land[c as keyof typeof land] })),
    ),
    home: { x: 1, y: 1, kind: 'expedition', name: 'Expedition', stores: { ...rules.cargo } },
    rival: { x: 4, y: 4, kind: 'expedition', name: 'Far expedition', stores: { ...rules.cargo } },
    accounts: { treasury: 12, domestic: 12 },
    research: { cultivation: 0, exchange: 1 },
    policy: { focus: 'growth', goal: 'cultivation', levy: 0 },
    fedTurns: 0,
    reports: [],
  }
}

const distance = (a: Tile, b: Site) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
export function preview(world: World) {
  const { stores, kind } = world.home
  if (kind !== 'expedition') return null
  const cost = Math.min(rules.ration, stores.food)
  return { ...stores, cost, food: stores.food - cost }
}

// The public view is an allowlist. In particular, never send the rival or raw orders.
export function observe(w: World) {
  return structuredClone({
    turn: w.turn,
    home: w.home,
    accounts: w.accounts,
    policy: w.policy,
    reports: w.reports,
    research: w.research,
    preview: preview(w),
    complete: w.turn > 2,
    tiles: w.tiles.filter((t) => distance(t, w.home) <= rules.sight),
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
  if (w.turn > 2) throw Error('The opening is complete.')
  if (plans.some((p) => p.turn !== w.turn)) throw Error('Stale turn.')
  const player = plans.find((p) => p.actor === 'home')
  const other = plans.find((p) => p.actor === 'rival')
  if (plans.length !== 2 || !player || other?.action !== 'hold')
    throw Error('One legal plan per nation is required.')
  if (w.home.kind === 'expedition') {
    if (player.action !== 'found') throw Error('Found your town first.')
    if (
      typeof player.name !== 'string' ||
      !player.name.trim() ||
      player.name.length > rules.nameLimit ||
      /[\u0000-\u001f\u007f]/u.test(player.name)
    )
      throw Error('Choose a valid town name.')
    return { action: 'found', name: player.name.trim() } as const
  }
  if (player.action !== 'hold') throw Error('Town already founded.')
  return { action: 'hold' } as const
}

// Only jobs reachable in F02 are enabled. Assign by preset, using each plot once.
function harvest(w: World): Report {
  const plots = w.tiles
    .filter((t) => distance(t, w.home) <= 1)
    .sort((a, b) => rules.yield[b.land] - rules.yield[a.land] || a.y - b.y || a.x - b.x)
  const { stores } = w.home
  const fields = plots
    .filter((t) => t.land === 'plain' || t.land === 'fertile')
    .slice(0, Math.min(rules.maxFarmers, stores.people))
  const farmers = fields.length
  const woodcutters = Number(stores.people > farmers && plots.some((t) => t.land === 'woods'))
  const researchers = Number(stores.people > farmers + woodcutters)
  const harvest = fields.reduce((sum, t) => sum + rules.yield[t.land], 0)
  const meals = stores.people * rules.meal
  if (stores.food + harvest < meals) throw Error('Opening requires a viable food supply.')
  const timber = woodcutters * rules.yield.woods
  const practice = Number(harvest >= meals && meals > 0)
  stores.food += harvest - meals
  stores.timber += timber
  w.fedTurns++
  w.research[w.policy.goal] += researchers + practice
  return {
    kind: 'harvest',
    turn: w.turn,
    jobs: { farmers, woodcutters, researchers },
    harvest,
    meals,
    timber,
    study: researchers,
    practice,
  }
}

export function resolve(world: World, plans: readonly Plan[]): World {
  const player = validate(world, plans)
  const w = structuredClone(world)
  const reservation = preview(w)
  if (player.action === 'found' && reservation) {
    w.home.stores.food = reservation.food
    w.home.name = player.name
    w.home.kind = 'town'
    w.reports.push({ turn: w.turn, kind: 'founded', name: player.name, ration: reservation.cost })
  } else {
    w.reports.push(harvest(w))
  }
  w.turn++
  return w
}

export function replay(log: readonly Plan[][]): World {
  return log.reduce<World>((w, plans) => resolve(w, plans), opening())
}
