import { useState, useEffect, useRef, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Users,
  Wheat,
  Logs,
  Coins,
  Sun,
  BookOpen,
  RotateCcw,
  X,
  Flag,
  MapPin,
  Landmark,
  ChevronRight,
  Check,
  Sprout,
  ArrowRight,
  Pickaxe,
  TreePine,
  Mountain,
  Leaf,
  ScrollText,
  FastForward,
  HelpCircle,
  Tent,
  Clock3,
  Waves,
  Globe2,
  Footprints,
} from 'lucide-react'
import GameWorker from './game.worker.ts?worker&inline'
import { rules, type Tile, type View, type TownOrder } from '../engine/index.ts'
import type { Reply, Command } from './game.worker.ts'
import { Board, cell, terrain } from './Board.tsx'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource/source-sans-3/latin-400.css'
import '@fontsource/source-sans-3/latin-600.css'
import { previewTown } from '../engine/settlement.ts'
import { TownOrders, warnings } from './TownOrders.tsx'
import './style.css'

function Crest() {
  return (
    <svg
      width="51"
      height="52"
      viewBox="0 0 56 58"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M4 22 Q6 9 28 3 Q50 9 52 22 M3 34 Q7 47 28 55 Q49 47 53 34" />
      <path d="M28 8v9M17 11l4 8M39 11l-4 8M9 17l7 5M47 17l-7 5" />
      <circle cx="28" cy="25" r="6" fill="currentColor" />
      <path d="M1 36L18 21L30 32L38 24L55 36L38 29L32 39L18 28Z" fill="currentColor" />
      <path d="M11 38L28 48L45 38M16 36L28 43L40 36" />
    </svg>
  )
}
const resources = [
  ['people', 'People', Users],
  ['food', 'Food', Wheat],
  ['timber', 'Timber', Logs],
  ['treasury', 'Treasury', Coins],
] as const
function Bar({ v, open }: { v: View; open: (m: ModalName) => void }) {
  return (
    <header>
      <div className="brand">
        <Crest />
        <span>
          A World
          <br />
          Unwritten
        </span>
      </div>
      <div className="resources">
        {resources.map(([key, label, Icon]) => (
          <button className={key} key={key} onClick={() => open('ledger')}>
            <Icon />
            <span>
              <small>{label}</small>
              <b>{key === 'treasury' ? v.accounts.treasury : v.home.stores[key]}</b>
            </span>
          </button>
        ))}
      </div>
      <div className="turn">
        <Sun />
        Turn {v.turn}
      </div>
      <nav>
        <button onClick={() => open('journal')} title="Chronicle" aria-label="Chronicle">
          <BookOpen />
        </button>
        <button onClick={() => open('help')} title="How to play" aria-label="How to play">
          <HelpCircle />
        </button>
        <button onClick={() => open('restart')} title="Restart" aria-label="Restart">
          <RotateCcw />
        </button>
      </nav>
    </header>
  )
}
function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const d = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = d.current!
    el.showModal()
    const i = el.querySelector('input')
    if (i) {
      i.focus()
      i.select()
    }
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={d}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === d.current) close()
      }}
    >
      <article>
        <button className="close" aria-label="Close" onClick={close}>
          <X />
        </button>
        <div className="kicker">A World Unwritten</div>
        <h2>{title}</h2>
        {children}
      </article>
    </dialog>
  )
}
function Row({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="row">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
type FoodReport = NonNullable<View['forecasts']>[0]
const mealCount = (n: number) => n + (n === 1 ? ' meal' : ' meals')
function outcome(r: FoodReport) {
  if (r.change === 1) return 'One new resident joined the town.'
  if (r.change === -1) return 'Two shortages in a row cost one resident.'
  if (r.unmet) return mealCount(r.unmet) + ' missed.'
  if (r.recovered) return 'Food supply recovered. Everyone ate.'
  return 'Everyone ate.'
}

function forecastText(r: FoodReport) {
  if (r.reason === 'loss') return 'A second shortage will cost one resident.'
  if (r.reason === 'shortage')
    return (
      mealCount(r.unmet) +
      ' will go unmet.' +
      (r.willLoseNextShortage ? ' Another shortage will cost one resident.' : '')
    )
  if (r.recovered) return 'This harvest will feed everyone again.'
  if (r.reason !== 'growth' && r.harvest < r.nextDemand)
    return 'The harvest falls short. Stored food will cover this turn.'
  switch (r.reason) {
    case 'housing':
      return 'Housing is full. Food stays in storage.'
    case 'reserve':
      return 'Growth would use the protected reserve.'
    case 'food':
      return 'Growth needs ' + rules.growthCost + ' food left after meals.'
    case 'waiting':
      return 'Feed everyone for two turns in a row to grow.'
    case 'growth':
      return r.harvest < r.nextDemand
        ? 'Growth would raise demand to ' +
            r.nextDemand +
            ' meals. Farms produce only ' +
            r.harvest +
            '.'
        : 'One new resident will join for ' + r.growthCost + ' food.'
  }
}

function SettlementPanel({
  v,
  busy,
  verified,
  send,
  draft,
  setDraft,
}: {
  draft: TownOrder
  setDraft: (order: TownOrder) => void
  v: View
  busy: boolean
  verified: boolean
  send: (command: Command) => void
}) {
  const [editing, setEditing] = useState(false)
  if (v.home.kind !== 'town' || !v.forecasts) return null
  const { town, stores } = v.home
  const reserve = draft.reserve ?? town.reserve
  const next = previewTown(v.tiles, v.home, v.turn, v.accounts, draft)
  const warning = warnings(next, town.market || !!draft.buildMarket)
  const last = v.reports.findLast((r) => r.kind === 'harvest')
  const risk = next.unmet > 0 || next.harvest < next.nextDemand
  return (
    <section className="settlement" aria-label="Town management">
      <p className="result">
        {last ? (
          <>
            <b>Turn {last.turn}</b> · {outcome(last)}
          </>
        ) : (
          'Town founded. The first harvest is due this turn.'
        )}
      </p>
      <Row icon={<Users />} label="Housing" value={stores.people + ' / ' + town.housing} />
      <Row
        icon={<Wheat />}
        label="Harvest / meals needed"
        value={next.harvest + ' / ' + next.mealsNeeded}
      />
      <Row
        icon={<Logs />}
        label="Timber this turn"
        value={stores.timber + ' → ' + (stores.timber + next.timber - next.timberUsed)}
      />
      <button
        className="manage"
        disabled={busy}
        aria-label="Town orders"
        onClick={() => setEditing(true)}
      >
        <span>Town orders</span>
        <span>
          {typeof next.labour === 'string' ? next.labour : 'manual'} · Levy {next.levy}
        </span>
        <ChevronRight />
      </button>
      {editing && (
        <Modal title="Town orders" close={() => setEditing(false)}>
          <TownOrders
            v={v}
            draft={draft}
            apply={(next) => {
              setDraft(next)
              setEditing(false)
            }}
          />
          <button className="quiet" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </Modal>
      )}
      <fieldset disabled={busy} className="reserves">
        <legend>Food reserve for growth</legend>
        <div>
          {([1, 0] as const).map((n) => (
            <button
              key={n}
              aria-pressed={reserve === n}
              onClick={() => setDraft({ ...draft, reserve: n })}
            >
              {n ? 'Protect one turn' : 'Allow spending'}
            </button>
          ))}
        </div>
      </fieldset>
      <div className={'outlook' + (risk ? ' risk' : '')}>
        <div className="projection">
          <span>
            Food{' '}
            <strong>
              {next.openingFood} → {next.closingFood}
            </strong>
          </span>
          <span>
            People{' '}
            <strong>
              {next.openingPeople} → {next.closingPeople}
            </strong>
          </span>
        </div>
        <p>{forecastText(next)}</p>
        {draft.buildMarket && <p>Market stall ordered</p>}
        {draft.relief && <p>Household payment ordered</p>}
        {warning && <p className="warning">{warning}</p>}
      </div>
      <button
        className="primary"
        disabled={busy}
        onClick={() =>
          send({
            kind: 'order',
            turn: v.turn,
            ...draft,
          })
        }
      >
        End turn <FastForward />
      </button>
      {reserve !== town.reserve && (
        <small>New reserve applies this turn and stays in effect.</small>
      )}
      {last && (
        <button
          className="quiet"
          disabled={busy || verified}
          onClick={() => send({ kind: 'replay' })}
        >
          {verified ? (
            <>
              <Check />
              Replay verified
            </>
          ) : (
            <>
              Verify replay
              <ChevronRight />
            </>
          )}
        </button>
      )}
    </section>
  )
}

function Record({ r }: { r: View['reports'][number] }) {
  const labels = {
    travel: 'Travel',
    claim: 'Contested site',
    contact: 'First contact',
    founded: 'Settlement',
    harvest: 'Harvest',
  }
  return (
    <div className="record">
      <div className="kicker">
        Turn {r.turn} · {labels[r.kind]}
      </div>
      {r.kind === 'travel' ? (
        <p>
          {r.blocked ? (
            'Passage blocked.'
          ) : (
            <>
              Travelled via {r.route.path.map(cell).join(' → ')} using {r.route.cost} of{' '}
              {rules.movement} movement points.
            </>
          )}{' '}
          {r.ration ? 'One food used.' : 'Missed ration. Returning to clear ground.'}
        </p>
      ) : r.kind === 'claim' ? (
        <p>
          A rival won the competing claim. Your expedition kept its people and cargo after paying{' '}
          {r.ration} food.
        </p>
      ) : r.kind === 'contact' ? (
        <p>First sight of the Tarn people at {cell(r.at)}.</p>
      ) : r.kind === 'founded' ? (
        <p>
          {r.name} was founded. The expedition used {r.ration} food. Production begins next turn.
        </p>
      ) : (
        <>
          <p>
            <strong>{outcome(r)}</strong>{' '}
            {r.change === -1 && <>{mealCount(r.unmet)} missed this turn. </>}
            {r.reason === 'reserve' && 'Growth held to protect one turn of food. '}
            {r.reason === 'housing' && 'Housing is full. '}
            {r.willLoseNextShortage && 'Another shortage will cost one resident. '}
          </p>
          <p>
            Food {r.openingFood} + {r.harvest} harvested − {r.meals} eaten
            {r.growthCost ? ' − ' + r.growthCost + ' for growth' : ''} = {r.closingFood}. Residents{' '}
            {r.openingPeople} → {r.closingPeople}.
          </p>
          <p>
            {typeof r.labour === 'string' ? r.labour : 'manual'} · Farmers {r.jobs.farmers} ·
            Woodcutters {r.jobs.woodcutters} · Researchers {r.jobs.researchers} · Merchants{' '}
            {r.jobs.merchants} · Builders {r.jobs.builders} · Idle {r.idle}
          </p>
          <p>
            Levy {r.collected} of {r.levy} · Treasury {r.closing.treasury} · Domestic{' '}
            {r.closing.domestic}.{' '}
            {r.paid > 0 && !r.jobs.builders && <>Households received {r.paid} coins.</>}
            {r.jobs.builders > 0 && (
              <>
                Stall built for {r.paid} coins and {r.timberUsed} timber.
              </>
            )}
          </p>
          <p>
            Exchange +{r.exchange} · Reserve {r.reserve ? 'on' : 'off'} · Timber +{r.timber} · Study
            +{r.study} · Practice +{r.practice}
          </p>
        </>
      )}
    </div>
  )
}

function Estimate({ site }: { site: View['sites'][number]['estimate'] }) {
  if (!site) return null
  return (
    <>
      <h3>{site.partial ? 'Known plots only' : 'First harvest'}</h3>
      <Row
        icon={<Wheat />}
        label={site.partial ? 'Food so far' : 'Food before meals'}
        value={'+' + site.harvest}
      />
      <Row icon={<Logs />} label="Timber" value={'+' + site.timber} />
    </>
  )
}
const terrainIcons = {
  woods: TreePine,
  plain: Leaf,
  ridge: Mountain,
  fertile: Wheat,
  water: Waves,
  peak: Mountain,
}
const titles = {
  found: 'Found a town',
  help: 'How to play',
  restart: 'Choose a world',
  compare: 'Compare sites',
  journal: 'Chronicle',
  ledger: 'National accounts',
}
type ModalName = keyof typeof titles

function App() {
  const worker = useRef<Worker | null>(null)
  const [draft, setDraft] = useState<TownOrder>({})
  const [modal, open] = useState<ModalName | null>(null)
  const [v, setView] = useState<View>()
  const [tile, setTile] = useState<Tile>()
  const [seed, setSeed] = useState('vale-1')
  const [name, setName] = useState('Alderford')
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [verified, setVerified] = useState(false)
  const send = (m: Command) => {
    setBusy(true)
    setError('')
    worker.current?.postMessage(m)
  }
  useEffect(() => {
    const w = new GameWorker()
    worker.current = w
    w.onmessage = ({ data }: MessageEvent<Reply>) => {
      setBusy(false)
      if (!data.error && !data.verified) setDraft({})
      setView(data.view)
      setError(data.error ?? '')
      setVerified(Boolean(data.verified))
      setTile(undefined)
    }
    w.onerror = () => {
      setError('Unable to load the local engine. Reload to try again.')
      setBusy(false)
    }
    send({ kind: 'start' })
    return () => w.terminate()
  }, [])
  if (!v) return <main className="loading">{error || 'Opening Alder Vale…'}</main>
  const selected = tile ?? v.tiles.find((t) => cell(v.home) === cell(t))!
  const here = cell(selected) === cell(v.home)
  const TerrainIcon = terrainIcons[selected.land]
  const route = v.options.find((t) => cell(t) === cell(selected))
  const estimate = v.sites.find((t) => cell(t) === cell(selected))?.estimate ?? null
  const rival = v.contact?.seen === v.turn && cell(v.contact) === cell(selected)
  const start = (worldSeed?: string) => {
    setName('Alderford')
    open(null)
    send({ kind: 'start', seed: worldSeed })
  }
  const restart = () => start(v.generated ? v.seed : undefined)
  const close = () => open(null)
  return (
    <>
      <Bar v={v} open={open} />
      <main>
        <Board view={v} selected={selected} pick={setTile} />
        <aside aria-live="polite">
          <div className={here && v.forecasts ? 'panel settled' : 'panel'}>
            <div className="kicker ornament">
              {!here ? 'Terrain' : v.preview ? 'Your expedition' : 'Your settlement'}
            </div>
            <div className="emblem">
              {!here ? <TerrainIcon /> : v.preview ? <Tent /> : <Landmark />}
            </div>
            <h1>{!here ? terrain[selected.land] : v.preview ? 'First settlement' : v.home.name}</h1>
            <div className="location">
              <MapPin />
              {here ? terrain[selected.land] : v.generated ? v.seed : 'Alder Vale'} <i />{' '}
              {cell(selected)}
            </div>
            <div className="rule" />
            {v.contact && (
              <div className="sighting">
                Tarn {v.contact.kind} · {cell(v.contact)} ·{' '}
                {v.contact.seen === v.turn ? 'In sight' : 'Last seen on turn ' + v.contact.seen}
              </div>
            )}
            {!here ? (
              <>
                <p>
                  {rival
                    ? 'The Tarn occupy this plot. You can settle nearby or continue exploring.'
                    : {
                        woods:
                          'Woodland takes a full turn to cross. A neighbouring town can gather timber here.',
                        ridge:
                          'Crossing the ridge costs a full turn. The ground is too steep to settle.',
                        plain: 'Grassland supports two food per farmer.',
                        fertile: 'Fertile ground yields three food per farmer.',
                        water: 'Water blocks the expedition.',
                        peak: 'The summit is impassable.',
                      }[selected.land]}
                </p>
                {!rival && v.preview && <Estimate site={estimate} />}
                {estimate?.partial && !rival && v.preview && (
                  <p>Unseen neighbours may improve this estimate.</p>
                )}
                {route && (
                  <Row
                    icon={<Footprints />}
                    label={route.path.map(cell).join(' → ')}
                    value={route.cost + ' / ' + rules.movement + ' moves'}
                  />
                )}
                <div className="actions">
                  {route && (
                    <>
                      <button
                        className="primary"
                        disabled={busy}
                        onClick={() => send({ kind: 'order', turn: v.turn, move: route })}
                      >
                        Move to {cell(selected)} <ArrowRight />
                      </button>
                      <small>
                        {v.preview?.cost ? 'Costs 1 food' : 'Missed ration'} · Ends turn {v.turn}
                      </small>
                    </>
                  )}
                  {!route && !rival && v.preview && rules.travel[selected.land] > 0 && (
                    <p>
                      {v.home.stores.food
                        ? 'Out of reach this turn.'
                        : 'No rations. Settle or take a marked recovery step.'}
                    </p>
                  )}
                  <button
                    className={route ? 'quiet' : 'primary'}
                    onClick={() => setTile(undefined)}
                  >
                    Return to {v.preview ? 'expedition' : 'town'}
                  </button>
                </div>
              </>
            ) : v.preview ? (
              <>
                <p>
                  {v.restriction ??
                    (v.preview.cost
                      ? 'Settle here or select a gold dot to travel. Each turn on the road costs one food.'
                      : 'Out of food. Settle here without a ration.')}
                </p>
                {v.restriction && (
                  <p>
                    {v.preview.cost
                      ? 'Select a gold dot to continue.'
                      : 'No food left. Follow a gold dot towards a settlement site.'}
                  </p>
                )}
                <Estimate site={estimate} />
                {estimate && (
                  <Row label="Food after founding" icon={<Wheat />} value={v.preview.food} />
                )}
                {estimate && estimate.harvest < v.home.stores.people && (
                  <p>
                    Local fields cannot feed everyone. Stores will cover up to {v.preview.food}{' '}
                    extra meals.
                  </p>
                )}
                <div className="actions">
                  {!v.restriction && (
                    <>
                      <button className="primary" disabled={busy} onClick={() => open('found')}>
                        <Flag />
                        Found town
                      </button>
                      <small>
                        Costs {v.preview.cost} food · Ends turn {v.turn}
                      </small>
                    </>
                  )}
                  <button
                    className={v.restriction ? 'primary' : 'quiet'}
                    onClick={() => open('compare')}
                  >
                    <Footprints />
                    Compare sites
                  </button>
                </div>
              </>
            ) : (
              <SettlementPanel
                draft={draft}
                setDraft={setDraft}
                v={v}
                busy={busy}
                verified={verified}
                send={send}
              />
            )}
            <button className="world" onClick={() => open('restart')}>
              <Globe2 />
              New world
            </button>
            {error && <p role="alert">{error}</p>}
          </div>
          <button className="journal" onClick={() => open('journal')}>
            <ScrollText />
            Chronicle<span>{v.reports.length}</span>
            <ChevronRight />
          </button>
        </aside>
      </main>
      {modal && (
        <Modal title={titles[modal]} close={close}>
          {modal === 'found' && v.preview && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!busy && name.trim()) {
                  close()
                  send({ kind: 'order', turn: v.turn, name })
                }
              }}
            >
              <label htmlFor="town">Town name</label>
              <input
                id="town"
                maxLength={rules.nameLimit}
                autoComplete="off"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <p>
                Founding uses {v.preview.cost} food. Your {v.preview.people} residents will start
                with {v.preview.food} food and {v.preview.timber} timber. Production starts on turn{' '}
                {v.turn + 1}.
              </p>
              <button className="primary" disabled={busy || !name.trim()}>
                <Flag />
                Confirm founding
              </button>
            </form>
          )}
          {modal === 'journal' &&
            (!v.reports.length ? (
              <p>Your expedition is ready. Move or found a town to begin the chronicle.</p>
            ) : (
              v.reports
                .slice()
                .reverse()
                .map((r) => <Record r={r} key={r.turn + r.kind} />)
            ))}
          {modal === 'ledger' && (
            <>
              <Row label="Treasury" icon={<Coins />} value={v.accounts.treasury} />
              <Row label="Domestic funds" icon={<Coins />} value={v.accounts.domestic} />
              <Row
                label="Levy per town"
                value={v.home.kind === 'town' ? v.home.town.levy : v.policy.initialLevy}
                icon={<Landmark />}
              />
              <Row label="Exchange" value={v.research.exchange} icon={<Pickaxe />} />
              <Row label="Cultivation" value={v.research.cultivation} icon={<Sprout />} />
              <p>
                The levy moves domestic coins into the treasury. Building a stall pays local
                workers. Food and timber are separate from both coin balances.
              </p>
            </>
          )}
          {modal === 'compare' && (
            <>
              <p>
                First harvest from known plots. Four residents need four food. A + beside a figure
                means more land remains to be seen.
              </p>
              <div className="routes">
                <div>
                  <span>Plot</span>
                  <span>Food</span>
                  <span>Timber</span>
                  <span>Move</span>
                </div>
                {[v.home, ...v.options].map((place) => {
                  const t = v.tiles.find((t) => cell(t) === cell(place))!
                  const site = v.sites.find((s) => cell(s) === cell(place))?.estimate
                  return (
                    <button
                      key={cell(t)}
                      onClick={() => {
                        setTile(t)
                        close()
                      }}
                    >
                      <span>
                        {cell(t)} · {terrain[t.land]}
                      </span>
                      <span>{site ? site.harvest + (site.partial ? '+' : '') : '–'}</span>
                      <span>{site ? site.timber + (site.partial ? '+' : '') : '–'}</span>
                      <span>{'cost' in place ? place.cost : 'Here'}</span>
                    </button>
                  )
                })}
              </div>
              <p>Choose a plot to inspect it. A dash means you cannot settle there.</p>
              {v.tiles.some((t) => t.seen < v.turn) && (
                <details>
                  <summary>Earlier sightings</summary>
                  {v.tiles
                    .filter((t) => t.seen < v.turn)
                    .map((t) => (
                      <p key={cell(t)}>
                        {cell(t)} · {terrain[t.land]} · Turn {t.seen}
                      </p>
                    ))}
                </details>
              )}
            </>
          )}
          {modal === 'restart' && (
            <>
              <p>
                Starting over clears this expedition and its chronicle. Current world ·{' '}
                {v.generated ? v.seed : 'Alder Vale'}
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  start(seed.trim())
                }}
              >
                <label htmlFor="seed">World seed</label>
                <input
                  id="seed"
                  value={seed}
                  maxLength={24}
                  required
                  pattern="[a-zA-Z0-9_\-]+"
                  onChange={(e) => setSeed(e.target.value)}
                />
                <p>
                  Reuse a seed to return to the same landscape, or enter a new one. Use letters,
                  numbers, underscores or hyphens.
                </p>
                <button className="primary" disabled={busy || !seed.trim()}>
                  Generate world
                </button>
              </form>
              <button className="quiet" onClick={() => start()}>
                Start in Alder Vale
              </button>
              {v.generated && (
                <button className="quiet" onClick={restart}>
                  Restart this seed
                </button>
              )}
            </>
          )}
          {modal === 'help' && (
            <>
              <p>
                Find a site that feeds four residents and gives you access to timber. Compare sites
                to see the first harvest from known plots.
              </p>
              <p>
                Gold dots mark reachable plots. Travel two clear steps or one rough step for one
                food. Darkened land shows earlier sightings. Look for the Tarn before settling if
                you want to meet them.{' '}
                {v.generated
                  ? 'You start in the west. Try travelling towards higher column letters.'
                  : 'Try B4, then D4.'}
              </p>
              <p>
                After founding, end turns to harvest. Two fully fed turns and four spare food let a
                town grow to six. A new resident starts work and eats on the following turn.
              </p>
              <p>
                Open Town orders to set a priority, assign workers yourself or choose a levy. A
                market stall pays residents to build it. A merchant needs some domestic funds at the
                start of each turn to earn exchange insight.
              </p>
              <p>
                Protect one turn keeps enough food for the larger population. Allow spending uses
                that reserve for growth. Meals always come first. Two consecutive shortages cost one
                resident. A full meal for everyone ends the shortage.
              </p>
              <p>
                {!v.generated &&
                  'For a difficult start, settle at D4 and try both reserve settings.'}{' '}
                Replay checks all committed turns. Reloading starts over.
              </p>
              <Row icon={<Clock3 />} label="World" value={v.generated ? v.seed : 'Alder Vale'} />
            </>
          )}
          {modal !== 'found' && (
            <button className="quiet" onClick={close}>
              Back to game
            </button>
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
