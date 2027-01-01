import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { generate, orders, opening, resolve, observe } from '../engine/index.ts'
import { pathToFileURL } from 'node:url'
import { resolve as filePath } from 'node:path'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
const errors = []
let server
async function pageFor(width, height) {
  const p = await browser.newPage({ viewport: { width, height } })
  p.setDefaultTimeout(6500)
  p.on('pageerror', (e) => errors.push(e.message))
  // Observe actual worker outputs without putting a debug interface into the app.
  await p.addInitScript(() => {
    window.replies = []
    const Original = window.Worker
    window.Worker = class extends Original {
      constructor(...args) {
        super(...args)
        this.addEventListener('message', (e) => window.replies.push(e.data))
      }
    }
  })
  return p
}
const first = resolve(opening(), orders('Oak & Ash'))
const second = resolve(first, orders())
async function journey(p, url) {
  const btn = (name) => p.getByRole('button', { name, exact: true })
  const snapshot = async (expected) => {
    const out = await p.evaluate(() => window.replies.at(-1))
    assert.deepEqual(out.view, observe(expected))
    assert.ok(!out.error)
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
  }
  await p.goto(url)
  await btn('Found town').waitFor()
  await snapshot(opening())
  assert.equal(await p.locator('.tile').count(), 11)
  await btn('Woodland C2').click()
  await p.getByRole('heading', { name: 'Woodland' }).waitFor()
  await btn('Return to expedition').click()
  await btn('Zoom in').click()
  await btn('Centre on home').click()
  await btn('Toggle grid').click()
  await btn('Found town').click()
  await p.getByLabel('Town name').fill('   ')
  assert.ok(await btn('Confirm founding').isDisabled())
  await p.keyboard.press('Escape')
  await snapshot(opening())
  await btn('Found town').click()
  await p.getByLabel('Town name').fill('Oak & Ash')
  await btn('Confirm founding').click()
  await btn('End turn').waitFor()
  await snapshot(first)
  assert.equal(await p.locator('h1').textContent(), 'Oak & Ash')
  assert.equal(await p.locator('.food b').textContent(), '7')
  await btn('End turn').click()
  await btn('Play again').waitFor()
  await snapshot(second)
  assert.equal(await p.locator('.food b').textContent(), '9')
  assert.equal(await p.locator('.timber b').textContent(), '6')
  await btn('Chronicle').click()
  assert.equal(await p.locator('dialog .record').count(), 2)
  await btn('Back to game').click()
  await btn('Verify replay').click()
  await btn('Replay verified').waitFor()
  await snapshot(second)
  await btn('Play again').click()
  await btn('Found town').waitFor()
  await snapshot(opening())
  console.log('F01–F03 • worker, UI and replay agree with Node at', p.viewportSize())
  await btn('Compare sites').click()
  await p.locator('.routes button').filter({ hasText: 'B4' }).click()
  await btn('Move to B4').click()
  const move = (w, x, y) =>
    resolve(w, [
      { actor: 'home', action: 'move', turn: w.turn, x, y },
      { actor: 'rival', action: 'hold', turn: w.turn },
    ])
  let onRoad = move(opening(), 1, 3)
  await btn('Grassland D4').waitFor()
  await snapshot(onRoad)
  await btn('Woodland B5').click()
  await p.getByText('2 / 2 moves').waitFor()
  await btn('Return to expedition').click()
  await btn('Grassland D4').click()
  await btn('Move to D4').click()
  onRoad = move(onRoad, 3, 3)
  await p.locator('.sighting').filter({ hasText: 'In sight' }).waitFor()
  await snapshot(onRoad)
  await btn('Grassland B4').click()
  await btn('Move to B4').click()
  onRoad = move(onRoad, 1, 3)
  await p.getByText(/Last seen on turn 3/).waitFor()
  await snapshot(onRoad)
  await btn('Compare sites').click()
  await p.locator('summary').click()
  await p.getByText('E5 · Grassland · Turn 3').waitFor()
  await btn('Back to game').click()
  await btn('New world').click()
  await p.getByLabel('World seed').fill('vale-1')
  await btn('Generate world').click()
  await btn('Grassland H10').waitFor()
  const generated = generate('vale-1')
  await snapshot(generated)
  await btn('Grassland H10').click()
  await btn('Move to H10').click()
  await p.locator('.turn').filter({ hasText: 'Turn 2' }).waitFor()
  const moved = move(generated, 7, 9)
  await snapshot(moved)
  await btn('Found town').click()
  await btn('Confirm founding').click()
  await btn('End turn').click()
  await btn('Verify replay').click()
  await btn('Replay verified').waitFor()
  const founded = resolve(
    moved,
    orders('Alderford').map((o) => ({ ...o, turn: 2 })),
  )
  await snapshot(
    resolve(
      founded,
      orders().map((o) => ({ ...o, turn: 3 })),
    ),
  )
  console.log('W01–W02 • movement, contact, memory and seeded replay verified at', p.viewportSize())
}
try {
  server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
  await server.listen()
  const p = await pageFor(1360, 840)
  await journey(p, server.resolvedUrls.local[0])
  const result = await p.evaluate(async () => {
    const { opening, orders, resolve, replay } = await import('/engine/index.ts')
    const a = orders('Oak & Ash'),
      b = orders()
    const w = resolve(opening(), a)
    const invalid = [a, [...b, b[0]], a.map((o) => ({ ...o, turn: 2 }))]
    const rejections = invalid.map((batch) => {
      const pre = JSON.stringify(w)
      try {
        resolve(w, batch)
        return false
      } catch {
        return pre === JSON.stringify(w)
      }
    })
    return { rejections, first: w, second: replay([a.reverse(), b.reverse()]) }
  })
  assert.deepEqual(result, { rejections: [true, true, true], first, second })
  console.log('F03 • full browser states, reversed plans, duplicate and stale orders verified')
  const contest = await p.evaluate(async () => {
    const { opening, resolve } = await import('/engine/index.ts')
    const w = opening()
    Object.assign(w.rival, { x: 1, y: 3 })
    return resolve(w, [
      { actor: 'rival', turn: 1, action: 'found', name: 'Tarn' },
      { actor: 'home', turn: 1, action: 'found', name: 'Haven' },
    ])
  })
  const claims = opening()
  Object.assign(claims.rival, { x: 1, y: 3 })
  assert.deepEqual(
    contest,
    resolve(claims, [
      { actor: 'home', turn: 1, action: 'found', name: 'Haven' },
      { actor: 'rival', turn: 1, action: 'found', name: 'Tarn' },
    ]),
  )
  console.log('W03 • contested founding agrees with Node under reversed submissions')
  const path = pathToFileURL(filePath('dist/A-World-Unwritten.html')).href
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
    [320, 640],
  ]) {
    const offline = await pageFor(width, height)
    await offline.context().setOffline(true)
    offline.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url())
    })
    await journey(offline, path)
    await offline.close()
  }
  assert.deepEqual(errors, [])
  console.log('Standalone build works offline. No external requests or browser errors.')
} finally {
  await server?.close()
  await browser.close()
}
