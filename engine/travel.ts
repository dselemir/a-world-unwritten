import {
  clear,
  distance,
  key,
  neighbours,
  point,
  production,
  rules,
  same,
  type Point,
  type Tile,
} from './terrain.ts'

export type Sighting = Point & { kind: 'expedition' | 'town'; seen: number }
export type Known = Tile & { seen: number }
export type Memory = { tiles: Known[]; contact: Sighting | null }

export function survey(
  memory: Memory,
  tiles: Tile[],
  at: Point,
  other: Omit<Sighting, 'seen'>,
  turn: number,
): Memory {
  const records = new Map(memory.tiles.map((t) => [key(t), t]))
  for (const { x, y, land } of tiles)
    if (distance({ x, y }, at) <= rules.sight)
      records.set(key({ x, y }), { x, y, land, seen: turn })
  const contact =
    distance(at, other) <= rules.sight
      ? { ...point(other), kind: other.kind, seen: turn }
      : memory.contact
  return { tiles: [...records.values()].sort((a, b) => key(a) - key(b)), contact }
}

export function siteReason(tile: Tile, contact: Sighting | null) {
  if (!clear(tile)) return 'Choose grassland or fertile plains to settle.'
  if (contact?.kind === 'town' && distance(tile, contact) < rules.separation)
    return 'Keep three steps from a neighbouring town.'
  return null
}

export function forecast(memory: Memory, at: Point, people: number, width: number, height: number) {
  const tile = memory.tiles.find((t) => same(t, at))!
  if (siteReason(tile, memory.contact)) return null
  const { harvest, timber } = production(memory.tiles, tile, people)
  const count =
    1 + Number(at.x > 0) + Number(at.x < width - 1) + Number(at.y > 0) + Number(at.y < height - 1)
  return {
    harvest,
    timber,
    partial: memory.tiles.filter((t) => distance(t, at) <= 1).length < count,
  }
}

export type Route = Point & { cost: number; path: Point[] }
export function routes(memory: Memory, at: Point, food: number, turn: number): Route[] {
  const { tiles, contact } = memory
  const grid = new Map(
    tiles
      .filter((t) => rules.travel[t.land] > 0 && !(contact?.seen === turn && same(t, contact)))
      .map((t) => [key(t), t]),
  )
  const start = grid.get(key(at))!
  // Out of food, walk back one step on a shortest known route to legal ground.
  if (!food) {
    if (!siteReason(start, contact)) return []
    const queue: Tile[] = [...grid.values()].filter((t) => !siteReason(t, contact))
    const steps = new Map(queue.map((t) => [key(t), 0]))
    for (const t of queue)
      for (const n of neighbours(t, grid))
        if (!steps.has(key(n))) {
          steps.set(key(n), steps.get(key(t))! + 1)
          queue.push(n)
        }
    return neighbours(at, grid)
      .filter((t) => steps.has(key(t)) && steps.get(key(t))! + 1 === steps.get(key(at)))
      .map((t) => ({ ...point(t), cost: rules.travel[t.land], path: [point(t)] }))
  }
  const found = new Map<number, Route>()
  function walk(p: Point, path: Point[], spent: number) {
    for (const t of neighbours(p, grid)) {
      const cost = spent + rules.travel[t.land]
      if (same(at, t) || cost > rules.movement || found.has(key(t))) continue
      const route = { ...point(t), cost, path: [...path, point(t)] }
      found.set(key(t), route)
      if (cost < rules.movement) walk(t, route.path, cost)
    }
  }
  walk(at, [], 0)
  return [...found.values()].sort((a, b) => key(a) - key(b))
}
