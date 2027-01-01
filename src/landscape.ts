import type { Tile } from '../engine/index.ts'

// Art coordinates are independent of the rules grid. The terrain beyond sight
// is a decorative frame and receives no information about hidden plots.
export const W = 1320,
  H = 1080,
  dx = 151,
  dy = 87,
  cx = W / 2,
  cy = H / 2
type Point = Pick<Tile, 'x' | 'y'>
export const position = (t: Point, origin: Point) => {
  const x = t.x - origin.x,
    y = t.y - origin.y
  return [cx + (x - y) * dx, cy + (x + y) * dy] as const
}
type C = CanvasRenderingContext2D
type Pt = [number, number]
function randomStream(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}
function poly(c: C, fill: string, n: number[], edge?: string, width = 1) {
  c.beginPath()
  for (let i = 0; i < n.length; i += 2) c.lineTo(n[i]!, n[i + 1]!)
  c.closePath()
  c.fillStyle = fill
  c.fill()
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke()
  }
}
function oval(c: C, x: number, y: number, w: number, h: number, fill: string) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
  c.fillStyle = fill
  c.fill()
}
function line(c: C, n: number[], color: string, width: number) {
  c.beginPath()
  for (let i = 0; i < n.length; i += 2) c.lineTo(n[i]!, n[i + 1]!)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function glow(c: C, x: number, y: number, w: number, h: number, col: string) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, col)
  g.addColorStop(1, col.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
export const corners = (x: number, y: number, scale = 1) => [
  x,
  y - dy * scale,
  x + dx * scale,
  y,
  x,
  y + dy * scale,
  x - dx * scale,
  y,
]
function tree(c: C, r: () => number, x: number, y: number, h: number, leaf: boolean) {
  const w = h * (0.22 + r() * 0.15)
  oval(c, x + w * 0.35, y, w * 1.28, w * 0.43, '#142b26a8')
  line(c, [x, y, x, y - h * 0.7], '#47361f', w * 0.22)
  if (leaf) {
    const cols = ['#21493a', '#2e5b39', '#497343', '#789343', '#aab34e']
    for (let j = 0; j < 5; j++) {
      const u = x + (r() - 0.5) * w,
        v = y - h * (0.38 + r() * 0.34)
      for (let i = 0; i < 5; i++)
        oval(
          c,
          u - i * w * 0.055,
          v - i * w * 0.12,
          w * (0.77 - i * 0.08),
          w * (0.86 - i * 0.11),
          cols[i]!,
        )
    }
    return
  }
  const bright = r() > 0.53
  for (let i = 0; i < 4; i++) {
    const b = y - h * (0.08 + i * 0.165),
      rad = w * (1 - i * 0.17),
      p = b - h * (0.45 - i * 0.015)
    poly(c, '#173b35', [x, p, x + rad, b - 1, x + rad * 0.25, b + 3, x - rad, b])
    poly(c, bright ? '#366440' : '#245243', [x, p, x + rad * 0.58, b - 2, x, b + 1, x - rad, b])
    poly(c, bright ? '#85a14c' : '#508154', [x, p, x - rad * 0.22, b - 6, x - rad, b])
    line(c, [x - 1, p + 2, x - rad * 0.67, b - h * 0.11], '#d7ce7877', 1.3)
  }
}
function peak(c: C, r: () => number, x: number, y: number, h: number) {
  const w = h * (0.7 + r() * 0.46),
    top = y - h
  glow(c, x, y, w * 1.3, h * 0.32, '#172622ab')
  const a = [
    x - w,
    y,
    x - w * 0.5,
    top + h * 0.45,
    x - w * 0.36,
    top + h * 0.39,
    x,
    top,
    x + w * 0.45,
    top + h * 0.38,
    x + w * 0.6,
    top + h * 0.45,
    x + w,
    y,
  ]
  poly(c, '#435960', a)
  poly(c, '#87928a', [
    ...a.slice(0, 8),
    x - w * 0.06,
    top + h * 0.48,
    x + w * 0.14,
    y - h * 0.18,
    x,
    y + 4,
    x - w * 0.7,
    y + 7,
  ])
  for (let j = 0; j < 16; j++) {
    const d = r() - 0.5,
      p = x + d * w,
      b = top + Math.abs(d) * h * 1.22
    const edge = p + d * w * 0.78
    poly(c, d < 0 ? (j % 2 ? '#c1bf9e99' : '#747d76') : j % 2 ? '#658085' : '#304956aa', [
      p,
      b,
      edge,
      y,
      edge + w * 0.1,
      y - h * 0.09,
      p + w * 0.06,
      b + h * 0.29,
    ])
  }
  poly(c, '#dee0ce', [
    x - w * 0.49,
    top + h * 0.47,
    x - w * 0.36,
    top + h * 0.39,
    x,
    top,
    x + w * 0.45,
    top + h * 0.38,
    x + w * 0.25,
    top + h * 0.29,
    x + w * 0.29,
    top + h * 0.42,
    x,
    top + h * 0.18,
    x - w * 0.17,
    top + h * 0.38,
    x - w * 0.14,
    top + h * 0.24,
  ])
  poly(c, '#fcf1cd', [
    x,
    top,
    x - w * 0.18,
    top + h * 0.31,
    x - w * 0.13,
    top + h * 0.16,
    x - w * 0.36,
    top + h * 0.39,
  ])
  glow(c, x, y, w * 1.3, h * 0.25, '#374e37eb')
}
function river(c: C, r: () => number) {
  const path = new Path2D(
    'M507 -60 C 370 135 519 206 390 295 S 136 377 166 526 S 329 559 353 702 S 192 753 261 858 S 530 986 395 1160',
  )
  for (const [i, color] of [
    '#45552d',
    '#b9ad70',
    '#ddd19c',
    '#528886',
    '#84cacc',
    '#368a99',
    '#277990',
  ].entries()) {
    c.strokeStyle = color
    c.lineWidth = [76, 68, 58, 52, 46, 38, 26][i]!
    c.stroke(path)
  }
  for (let i = 0; i < 14000; i++) {
    const x = 110 + r() * 420,
      y = r() * H
    if (c.isPointInStroke(path, x, y))
      line(c, [x - 4, y, x + r() * 8, y - 1], i % 4 ? '#94d8cf63' : '#f1ffe887', 0.5 + r() * 1.5)
  }
}
function paintField(c: C, r: () => number, x: number, y: number) {
  c.save()
  c.translate(x, y)
  c.transform(0.94, 0.53, -0.94, 0.53, 0, 0)
  for (let j = 0; j < 4; j++) {
    const left = -57 + 58 * (j % 2),
      top = -58 + 58 * Math.floor(j / 2)
    c.fillStyle = ['#a19a42', '#e4b654', '#96a544', '#cf993d'][j]!
    c.fillRect(left, top, 54, 54)
    for (let i = 0; i < 12; i++) {
      let a = left + i * 4.5
      line(c, [a, top, a, top + 53], i % 2 ? '#705c2677' : '#fff89699', 2)
      for (let z = 0; z < 8; z++) oval(c, a + r() * 4, top + r() * 51, 2, 1, '#ffea8380')
    }
  }
  c.restore()
}
function ground(c: C, tiles: Tile[], origin: Point) {
  const r = randomStream(702)
  c.fillStyle = '#859a51'
  c.fillRect(0, 0, W, H)
  for (let i = 0; i < 950; i++) {
    glow(
      c,
      r() * W,
      r() * H,
      r() * 106 + 35,
      r() * 72 + 25,
      ['#30593888', '#40553491', '#c4c562b5', '#efe08d70', '#a6af5688'][i % 5]!,
    )
  }
  for (let i = 0; i < 48000; i++) {
    const x = r() * W,
      y = r() * H
    oval(
      c,
      x,
      y,
      r() * 4 + 0.3,
      0.35 + r(),
      ['#c6c26093', '#2f542b4a', '#fff1a135', '#32502f58'][i % 4]!,
    )
  }
  const region = (
    x: number,
    y: number,
    w: number,
    h: number,
    n: number,
    min: number,
    range: number,
    leaf = 0.1,
  ) => {
    const trees: Pt[] = []
    for (let i = 0; i < n; i++) {
      const a = r() * 2 * Math.PI,
        b = Math.sqrt(r())
      trees.push([x + Math.cos(a) * b * w, y + Math.sin(a) * b * h])
    }
    for (const [u, v] of trees.sort((a, b) => a[1] - b[1]))
      tree(c, r, u, v, min + r() * range, r() < leaf)
  }
  for (let i = 0; i < 15; i++) peak(c, r, 40 + i * 96, 132 + r() * 90, 90 + r() * 156)
  region(675, 220, 710, 53, 505, 29, 56)
  for (let i = 0; i < 7; i++) peak(c, r, 930 + i * 74, 273 + r() * 90, 90 + r() * 147)
  region(1095, 398, 240, 106, 215, 40, 62, 0.13)
  region(164, 368, 230, 187, 390, 30, 69, 0.25)
  region(90, 687, 160, 156, 260, 36, 45)
  river(c, r)
  // A dirt track curves through the camp towards the grain fields.
  const trail = new Path2D(
    'M 978 315 Q 830 395 800 455 T 648 542 Q 507 559 504 671 T 400 822 Q 324 864 410 957 T 587 1095',
  )
  for (const w of [16, 12, 4]) {
    c.lineWidth = w
    c.strokeStyle = w === 16 ? '#826d39aa' : w === 12 ? '#cfb478' : '#ab914b87'
    c.stroke(trail)
  }
  for (const t of [...tiles].sort((a, b) => a.x + a.y - b.x - b.y)) {
    const [x, y] = position(t, origin)
    if (Math.abs(x - cx) > cx + 151 || Math.abs(y - cy) > cy + 160) continue
    if (t.land === 'water') {
      poly(c, '#437c87', corners(x, y), '#c7c69d', 3)
      for (let i = 0; i < 60; i++) {
        const v = r() * 145 - 72,
          u = (r() - 0.5) * (242 - 2.85 * Math.abs(v))
        line(c, [x + u - 7, y + v, x + u + 9, y + v - 1], i % 3 ? '#8fc5c5' : '#c1dbd3', 1.3)
      }
    } else if (t.land === 'peak') {
      peak(c, r, x, y + 38, 181)
    } else if (t.land === 'ridge') {
      peak(c, r, x - 72, y, 100)
      peak(c, r, x + 36, y + 8, 140)
      peak(c, r, x - 22, y + 24, 89)
      region(x, y + 38, 80, 15, 22, 13, 29)
    } else if (t.land === 'woods') {
      region(x, y + 16, 111, 53, 89, 27, 49, 0.15)
    } else if (t.land === 'fertile') {
      glow(c, x, y, 149, 87, '#fadd6999')
      if (t.x !== origin.x || t.y !== origin.y) paintField(c, r, x - 5, y + 8)
    } else {
      region(x + (t.y === 3 ? -68 : 50), y + 10, 47, 24, 6, 21, 28, 0.8)
      for (let n = 0; n < 27; n++) {
        const u = x + r() * 100 - 83,
          v = y + r() * 40 - 18
        oval(c, u, v, 1.8, 0.9, n % 2 ? '#f1d570' : '#fff7cd')
      }
    }
  }
  region(1222, 690, 232, 241, 510, 37, 59, 0.18)
  region(885, 949, 261, 150, 259, 28, 67, 0.19)
  region(573, 987, 151, 173, 113, 32, 51, 0.28)
  region(101, 988, 192, 188, 189, 31, 64)
  // A soft vignette bounds the playable diamond, with stylised banks of mist.
  const ring = c.createRadialGradient(cx, cy, 242, cx, cy, 632)
  ring.addColorStop(0, '#1d323000')
  ring.addColorStop(0.56, '#1538395e')
  ring.addColorStop(1, '#0b202bbf')
  c.fillStyle = ring
  c.fillRect(0, 0, W, H)
  for (let i = 0; i < 490; i++) {
    const a = r() * Math.PI * 2,
      b = 1 + r() * 0.9
    const x = cx + Math.cos(a) * 485 * b,
      y = cy + Math.sin(a) * 297 * b
    glow(c, x, y, 42 + r() * 113, 23 + r() * 63, i % 3 ? '#aec5b63b' : '#f7f0d956')
  }
  // Small variations in paper grain keep distant slopes and trees distinct.
  const im = c.getImageData(0, 0, c.canvas.width, c.canvas.height)
  for (let i = 0; i < im.data.length; i += 4) {
    const v = (r() - 0.5) * 15
    for (let j = i; j < i + 3; j++) im.data[j] = im.data[j]! + v
  }
  c.putImageData(im, 0, 0)
}

function tent(c: C, x: number, y: number, s: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  oval(c, 7, 3, 41, 12, '#3e371b99')
  poly(c, '#d7a45e', [-38, 0, -9, -39, 13, -42, 37, -9, 38, -1, 8, 10], '#543c20', 1.6)
  poly(c, '#fff1bc', [-38, 0, -9, -39, 8, 10], '#684423')
  poly(c, '#513328', [-26, 2, -11, -30, -6, 7])
  poly(c, '#e6bd78', [-11, -31, -16, 5, -6, 7])
  poly(c, '#fff2be', [-10, -39, 13, -42, 35, -8, 7, -1])
  poly(c, '#e9cd95', [-2, -36, 13, -42, 35, -8, 18, -6])
  line(c, [-8, -40, -47, 3], '#443119', 1.4)
  line(c, [-8, -40, 15, 13], '#62411c', 1.3)
  c.restore()
}
function house(c: C, x: number, y: number, s: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  oval(c, 4, 1, 34, 9, '#18191090')
  poly(c, '#ffe9ad', [-25, -3, -25, -29, -13, -42, 1, -20, 1, 6], '#5f4228')
  poly(c, '#cfa166', [1, 6, 1, -20, 24, -29, 24, -2], '#63412b')
  poly(c, '#b14d32', [-14, -44, 8, -50, 29, -27, 1, -17], '#5e3923')
  line(c, [-29, -25, -14, -44, 1, -17, 29, -27], '#70402c', 4)
  line(c, [-14, -44, 9, -50, 29, -27], '#ef9751', 2)
  line(c, [-12, 1, -12, -15], '#543823', 8)
  line(c, [11, -12, 11, -6], '#51301e', 5)
  c.restore()
}
export function buildings(c: C, town: boolean) {
  glow(c, 0, 8, 104, 55, '#513d1a9c')
  oval(c, 0, 6, 77, 34, '#c3a464')
  if (town) {
    for (const [x, y, s] of [
      [6, -29, 1.15],
      [-39, -6, 1],
      [46, 3, 1.1],
      [-13, 22, 0.92],
      [18, 30, 0.72],
    ] as const)
      house(c, x, y, s)
  } else {
    tent(c, -25, -13, 0.92)
    tent(c, 36, 0, 0.76)
    tent(c, -8, 17, 1.04)
    for (let i = 0; i < 9; i++)
      oval(c, 49 + 10 * Math.cos(i * 0.7), 25 + 5 * Math.sin(i * 0.7), 3, 2, '#6c5744')
    glow(c, 49, 22, 22, 19, '#ffb940ef')
    poly(c, '#f86e19', [41, 24, 44, 11, 49, 18, 50, 7, 57, 24])
    poly(c, '#ffec82', [44, 25, 49, 17, 51, 21, 53, 16, 54, 25])
  }
  line(c, [2, -11, 2, -105], '#462a1d', 4)
  line(c, [1, -12, 1, -105], '#efcb78', 1.4)
  oval(c, 2, -105, 3.6, 4, '#ffde88')
  poly(c, '#a83929', [4, -101, 28, -97, 50, -101, 42, -87, 52, -76, 29, -72, 4, -76], '#ffd17b', 2)
  poly(c, '#ffd57f', [21, -95, 25, -88, 31, -85, 25, -83, 21, -77, 18, -83, 12, -86, 18, -88])
}
export function landscape(tiles: Tile[], origin: Point) {
  const art = document.createElement('canvas')
  art.width = W * 1.5
  art.height = H * 1.5
  const c = art.getContext('2d')!
  c.scale(1.5, 1.5)
  c.lineJoin = 'round'
  ground(c, tiles, origin)
  return art
}
