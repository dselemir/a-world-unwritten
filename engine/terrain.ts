export const rules = {
  id: 'economy.1',
  schema: 4,
  openingCoins: 12,
  levies: [0, 1, 2],
  defaultLevy: 1,
  reliefCoins: 2,
  market: { coins: 2, timber: 2, workers: 1, insight: 1 },
  housing: 6,
  minResidents: 1,
  defaultReserve: 1,
  growthCost: 4,
  fedForGrowth: 2,
  shortagesForLoss: 2,
  seed: 'alder-vale',
  size: 5,
  width: 24,
  height: 16,
  attempts: 128,
  sight: 2,
  movement: 2,
  separation: 3,
  ration: 1,
  meal: 1,
  yield: { plain: 2, fertile: 3, woods: 2, ridge: 0, water: 0, peak: 0 },
  travel: { plain: 1, fertile: 1, woods: 2, ridge: 2, water: 0, peak: 0 },
  maxFarmers: 2,
  researchGoal: 6,
  nameLimit: 24,
  cargo: { people: 4, food: 8, timber: 4 },
} as const

export type Point = { x: number; y: number }
export type Tile = Point & { land: keyof typeof rules.yield }
export type Field = { tiles: Tile[]; home: Point; rival: Point }
export const distance = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
export const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y
export const key = (p: Point) => p.y * rules.width + p.x
export const clear = (t: Tile) => t.land === 'plain' || t.land === 'fertile'
export const point = ({ x, y }: Point) => ({ x, y })

export function resources(tiles: Tile[], at: Point) {
  const plots = tiles.filter((t) => distance(t, at) <= 1)
  const fields = plots
    .filter(clear)
    .sort((a, b) => rules.yield[b.land] - rules.yield[a.land] || key(a) - key(b))
    .slice(0, rules.maxFarmers)
    .map((t) => rules.yield[t.land])
  return { fields, woods: plots.some((t) => t.land === 'woods') }
}

// The founding preview always uses the initial growth policy.
export function production(tiles: Tile[], at: Point, people: number) {
  const { fields, woods } = resources(tiles, at)
  return {
    harvest: fields.slice(0, people).reduce<number>((sum, n) => sum + n, 0),
    timber: people > fields.length && woods ? rules.yield.woods : 0,
  }
}

// Independent keyed draws. No mutable random stream is shared with a preview.
export function draw(label: string) {
  let n = 2166136261
  for (const c of label) n = Math.imul(n ^ c.codePointAt(0)!, 16777619)
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
  return (n ^ (n >>> 16)) >>> 0
}
export function candidate(seed: string, attempt = 0): Field {
  const rand = (tag: string, max: number) =>
    draw(JSON.stringify(['terrain', seed, attempt, tag])) % max
  const tiles: Tile[] = []
  let valley = 6 + rand('channel', 4)
  for (let x = 0; x < rules.width; x++) {
    valley = Math.min(10, Math.max(5, valley + rand('bend' + x, 3) - 1))
    const north = 1 + rand('north' + x, 3),
      south = rules.height - 1 - rand('south' + x, 3)
    for (let y = 0; y < rules.height; y++) {
      const roll = rand(x + ',' + y, 100)
      const coast = y < north || y >= south || !x || x === rules.width - 1
      const land = coast
        ? 'water'
        : Math.abs(y - valley) < 2
          ? roll < 55
            ? 'fertile'
            : roll < 85
              ? 'plain'
              : 'woods'
          : roll < 6
            ? 'peak'
            : roll < 22
              ? 'ridge'
              : roll < 48
                ? 'woods'
                : roll < 61
                  ? 'fertile'
                  : 'plain'
      tiles.push({ x, y, land })
    }
  }
  return {
    tiles,
    home: { x: 6 + rand('west', 4), y: 5 + rand('a', 6) },
    rival: { x: 14 + rand('east', 4), y: 5 + rand('b', 6) },
  }
}
export function neighbours(p: Point, grid: Map<number, Tile>) {
  return [key(p) - 1, key(p) + 1, key(p) - rules.width, key(p) + rules.width]
    .map((k) => grid.get(k))
    .filter((t): t is Tile => !!t && distance(p, t) === 1)
}
export function assess({ tiles, home, rival }: Field): string | null {
  const grid = new Map(tiles.filter((t) => rules.travel[t.land]).map((t) => [key(t), t]))
  for (const [id, at] of [
    ['home', home],
    ['rival', rival],
  ] as const) {
    const t = grid.get(key(at))
    if (!t || !clear(t)) return id + ' needs clear ground'
    if (production(tiles, at, rules.cargo.people).harvest < rules.cargo.people * rules.meal)
      return id + ' cannot feed the first four residents'
  }
  if (distance(home, rival) <= rules.sight) return 'starts already in contact'
  // Breadth first by turn. Every destination is within sight of its origin.
  const visited = new Map([[key(home), 0]]),
    queue = [home]
  function visit(t: Tile, turn: number) {
    if (visited.has(key(t))) return
    visited.set(key(t), turn)
    queue.push(t)
  }
  let contact = false
  for (const p of queue) {
    const turns = visited.get(key(p))!
    if (distance(p, rival) <= rules.sight && turns * rules.ration < rules.cargo.food) contact = true
    for (const t of neighbours(p, grid)) {
      visit(t, turns + 1)
      if (rules.travel[t.land] === 1)
        for (const next of neighbours(t, grid))
          if (rules.travel[next.land] === 1) visit(next, turns + 1)
    }
  }
  if (visited.size !== grid.size) return 'disconnected land'
  if (!contact) return 'contact would exhaust travel rations'
  if (!tiles.some((t) => t.land === 'woods')) return 'no reachable timber'
  return null
}
