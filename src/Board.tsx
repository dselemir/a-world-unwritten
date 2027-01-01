import { useEffect, useRef, useState } from 'react'
import { Crosshair, Grid2x2, Minus, Plus, TentTree, Landmark } from 'lucide-react'
import { landscape, buildings, corners, position, W, H, cx, cy } from './landscape.ts'
import type { View, Tile } from '../engine/index.ts'
export const cell = (t: { x: number; y: number }) => String.fromCharCode(65 + t.x) + (t.y + 1)
export const terrain = {
  fertile: 'Fertile plains',
  plain: 'Grassland',
  woods: 'Woodland',
  ridge: 'High ridge',
  water: 'Coastal waters',
  peak: 'Mountain peak',
}
export function Board({
  view,
  selected,
  pick,
}: {
  view: View
  selected: Tile
  pick: (t: Tile) => void
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [zoom, setZoom] = useState(1),
    [grid, setGrid] = useState(true)
  const [hover, setHover] = useState<string>()
  const [size, setSize] = useState(0)
  const [art, setArt] = useState<HTMLCanvasElement>()
  const worldKey = JSON.stringify({
    tiles: view.tiles.map(({ x, y, land }) => ({ x, y, land })),
    origin: { x: view.home.x, y: view.home.y },
  })
  const label = view.generated ? view.seed : 'Alder Vale'
  const activeHover = view.tiles.find((t) => cell(t) === hover)
  useEffect(() => {
    const { tiles, origin } = JSON.parse(worldKey)
    setArt(landscape(tiles, origin))
    setHover(undefined)
    setZoom(1)
  }, [worldKey])
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      if (!e) return
      const { width: w, height: h } = e.contentRect
      setSize(Math.min(w / 945, (h - 75) / 620))
    })
    ro.observe(wrap.current!)
    return () => ro.disconnect()
  }, [])
  const scale = size * zoom
  const town = view.home.kind === 'town'
  useEffect(() => {
    if (!art || !canvas.current || !size) return
    const el = canvas.current,
      c = el.getContext('2d')!
    const d = Math.min(2, window.devicePixelRatio || 1)
    const w = el.clientWidth,
      h = el.clientHeight
    el.width = Math.round(w * d)
    el.height = Math.round(h * d)
    c.setTransform(scale * d, 0, 0, scale * d, (w / 2 - cx * scale) * d, (h / 2 - cy * scale) * d)
    const edge = Math.max(w / W, h / H) / scale
    if (edge > 1) {
      c.save()
      c.globalAlpha = 0.5
      c.drawImage(art, cx * (1 - edge), cy * (1 - edge), W * edge, H * edge)
      c.restore()
    }
    c.drawImage(art, 0, 0, W, H)
    const outline = (
      t: Pick<Tile, 'x' | 'y'>,
      color: string,
      fill: string,
      width: number,
      inset = 1,
    ) => {
      const ns = corners(...position(t, view.home), inset)
      c.beginPath()
      for (let i = 0; i < ns.length; i += 2) c.lineTo(ns[i]!, ns[i + 1]!)
      c.closePath()
      c.fillStyle = fill
      c.fill()
      c.strokeStyle = color
      c.lineWidth = width / scale
      c.stroke()
    }
    if (grid)
      for (const t of view.tiles) {
        outline(t, '#26322370', 'transparent', 2)
        outline(t, '#fff1bd80', 'transparent', 1)
      }
    for (const t of view.tiles) if (t.seen < view.turn) outline(t, '#c9c09866', '#0e2838a3', 1)
    for (const t of view.options) {
      const [x, y] = position(t, view.home)
      c.beginPath()
      c.arc(x, y + 24, 5 / scale, 0, Math.PI * 2)
      c.fillStyle = '#ffefb4'
      c.fill()
      c.strokeStyle = '#55432a'
      c.lineWidth = 1.4 / scale
      c.stroke()
    }
    if (view.contact && view.contact.seen === view.turn) {
      outline(view.contact, '#ffac89', '#892e2350', 3)
      c.save()
      c.translate(...position(view.contact, view.home))
      buildings(c, view.contact.kind === 'town')
      c.restore()
    }
    const current = view.tiles.find((t) => cell(t) === hover)
    if (current) outline(current, '#fff4c9', '#fff5cb26', 1.3)
    c.save()
    c.shadowColor = '#ffcf47'
    c.shadowBlur = 13
    outline(selected, '#ffda6d', '#ffe28333', 3)
    c.restore()
    outline(selected, '#fff8cb', 'transparent', 1, 0.947)
    c.save()
    c.translate(cx, cy)
    c.scale(1.24, 1.24)
    buildings(c, town)
    c.restore()
  }, [view, scale, art, hover, grid, town, selected, size])
  const focus = () => pick(view.tiles.find((t) => cell(t) === cell(view.home))!)
  return (
    <div ref={wrap} className="board" role="region" aria-label={label}>
      <canvas ref={canvas} aria-hidden="true" />
      {view.tiles
        .filter((t) => t.seen === view.turn)
        .map((t) => {
          const [x, y] = position(t, view.home)
          return (
            <button
              key={cell(t)}
              className="tile"
              aria-pressed={cell(t) === cell(selected)}
              aria-label={terrain[t.land] + ' ' + cell(t)}
              onMouseEnter={() => setHover(cell(t))}
              onMouseLeave={() => setHover(undefined)}
              onFocus={() => setHover(cell(t))}
              onBlur={() => setHover(undefined)}
              onClick={() => pick(t)}
              style={{
                left: 'calc(50% + ' + (x - cx) * scale + 'px)',
                top: 'calc(50% + ' + (y - cy) * scale + 'px)',
                width: 302 * scale,
                height: 174 * scale,
              }}
            />
          )
        })}
      <div className="marker" style={{ top: 'calc(50% - ' + (scale * 235 + 15) + 'px)' }}>
        {town ? <Landmark /> : <TentTree />}
        {view.home.name}
      </div>
      <div className="compass" aria-hidden="true">
        <span>N</span>
        <svg viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="29" fill="#172a29a8" stroke="#efdaa1" />
          <circle cx="40" cy="40" r="25" fill="none" stroke="#eace86" strokeDasharray="1 4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((n) => (
            <g key={n} transform={'rotate(' + n + ' 40 40)'}>
              <path d={n % 90 ? 'M36 40 L40 16 L44 40' : 'M34 40 L40 3 L46 40'} fill="#ffeaa7" />
              <path d={n % 90 ? 'M40 40 L40 16 L44 40' : 'M40 40 L40 3 L46 40'} fill="#896436" />
            </g>
          ))}
          <circle cx="40" cy="40" r="4" fill="#f7d580" stroke="#322519" />
        </svg>
      </div>
      <div className="tools">
        <button
          aria-label="Zoom out"
          title="Zoom out"
          disabled={zoom === 1}
          onClick={() => setZoom(zoom - 0.25)}
        >
          <Minus />
        </button>
        <button
          aria-label="Zoom in"
          title="Zoom in"
          disabled={zoom === 1.5}
          onClick={() => setZoom(zoom + 0.25)}
        >
          <Plus />
        </button>
        <button
          aria-label="Centre on home"
          title="Centre on home"
          onClick={() => {
            setZoom(1)
            focus()
          }}
        >
          <Crosshair />
        </button>
        <button
          aria-label="Toggle grid"
          title="Toggle grid"
          aria-pressed={grid}
          onClick={() => setGrid(!grid)}
        >
          <Grid2x2 />
        </button>
      </div>
      <span className="place">
        {activeHover ? terrain[activeHover.land] + ' · ' + hover : label}
      </span>
    </div>
  )
}
