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
} from 'lucide-react'
import GameWorker from './game.worker.ts?worker&inline'
import { rules, type Tile, type View } from '../engine/index.ts'
import type { Reply, Command } from './game.worker.ts'
import { Board, cell, terrain } from './Board.tsx'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource/source-sans-3/latin-400.css'
import '@fontsource/source-sans-3/latin-600.css'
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
        Turn {Math.min(v.turn, 2)}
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
function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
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
        <div className="kicker">Alder Vale</div>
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
function Record({ r }: { r: View['reports'][number] }) {
  return (
    <div className="record">
      <div className="kicker">
        Turn {r.turn} · {r.kind === 'founded' ? 'Settlement' : 'Harvest'}
      </div>
      {r.kind === 'founded' ? (
        <p>
          {r.name} was founded. The expedition used {r.ration} food for travel. Production begins next
          turn.
        </p>
      ) : (
        <p>
          {r.jobs.farmers} farmers harvested {r.harvest} food. Residents ate {r.meals}. A woodcutter
          gathered {r.timber} timber. Study added {r.study} cultivation point and feeding everyone from
          the harvest added {r.practice} more.
        </p>
      )}
    </div>
  )
}

const terrainIcons = { woods: TreePine, plain: Leaf, ridge: Mountain, fertile: Wheat }
const titles = {
  found: 'Found a town',
  help: 'How to play',
  restart: 'Restart the opening?',
  journal: 'Chronicle',
  ledger: 'National accounts',
}
type ModalName = keyof typeof titles

function App() {
  const worker = useRef<Worker | null>(null)
  const [modal, open] = useState<ModalName | null>(null)
  const [v, setView] = useState<View>()
  const [tile, setTile] = useState<Tile>()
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
  const last = v.reports.at(-1)
  const restart = () => {
    setName('Alderford')
    open(null)
    send({ kind: 'start' })
  }
  const close = () => open(null)
  return (
    <>
      <Bar v={v} open={open} />
      <main>
        <Board view={v} selected={selected} pick={setTile} />
        <aside aria-live="polite">
          <div className="panel">
            <div className="kicker ornament">
              {!here
                ? 'Terrain'
                : v.preview
                  ? 'Your expedition'
                  : v.complete
                    ? 'Opening complete'
                    : 'Your settlement'}
            </div>
            <div className="emblem">{!here ? <TerrainIcon /> : v.preview ? <Tent /> : <Landmark />}</div>
            <h1>{!here ? terrain[selected.land] : v.preview ? 'First settlement' : v.home.name}</h1>
            <div className="location">
              <MapPin />
              {here ? terrain[selected.land] : 'Alder Vale'} <i /> {cell(selected)}
            </div>
            <div className="rule" />
            {!here ? (
              <>
                <p>
                  {
                    {
                      woods: 'Woodcutters can gather timber here.',
                      ridge: 'The rocks are too steep to farm.',
                      plain: 'Grassland supports farming.',
                      fertile: 'Rich soil gives each farmer a better harvest.',
                    }[selected.land]
                  }
                </p>
                <Row
                  label="Within town reach"
                  icon={<MapPin />}
                  value={
                    Math.abs(selected.x - v.home.x) + Math.abs(selected.y - v.home.y) <= 1 ? 'Yes' : 'No'
                  }
                />
                {selected.land !== 'ridge' && (
                  <Row
                    label="Yield per worker"
                    icon={<TerrainIcon />}
                    value={
                      rules.yield[selected.land] + (selected.land === 'woods' ? ' timber' : ' food')
                    }
                  />
                )}
                <div className="actions">
                  <button className="primary" onClick={() => setTile(undefined)}>
                    Return to {v.preview ? 'expedition' : 'town'}
                    <ArrowRight />
                  </button>
                </div>
              </>
            ) : v.preview ? (
              <>
                <p>
                  Settle beside the fertile fields of Alder Vale. The nearby woodland will supply your
                  town with timber.
                </p>
                <h3>Founding preview</h3>
                <Row label="Residents" icon={<Users />} value={v.preview.people} />
                <Row
                  label="Food after travel"
                  icon={<Wheat />}
                  value={
                    <>
                      {v.home.stores.food} <ArrowRight /> {v.preview.food}
                    </>
                  }
                />
                <Row label="Timber" icon={<Logs />} value={v.preview.timber} />
                <div className="actions">
                  <button className="primary" disabled={busy} onClick={() => open('found')}>
                    <Flag />
                    Found town
                  </button>
                  <small>Costs {v.preview.cost} food · Ends turn 1</small>
                </div>
              </>
            ) : last?.kind === 'founded' ? (
              <>
                <p>Your expedition has settled in {v.home.name}. The first harvest is due this turn.</p>
                <h3>Turn 1 report</h3>
                <Row label="Travel ration" icon={<Wheat />} value="−1 food" />
                <Row label="Growth priority" icon={<Sprout />} value="Active" />
                <Row label="Research" icon={<BookOpen />} value="Cultivation" />
                <div className="actions">
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => send({ kind: 'order', turn: v.turn })}
                  >
                    End turn <FastForward />
                  </button>
                  <small>Keep current priorities</small>
                </div>
              </>
            ) : last?.kind === 'harvest' ? (
              <>
                <p>
                  Your first harvest fed all {last.meals} residents. The town now holds{' '}
                  {v.home.stores.food} food and {v.home.stores.timber} timber.
                </p>
                <h3>Turn 2 report</h3>
                <Row
                  icon={<Wheat />}
                  label="Harvest less meals"
                  value={'+' + last.harvest + ' − ' + last.meals}
                />
                <Row icon={<Logs />} label="Timber gathered" value={'+' + last.timber} />
                <Row
                  icon={<Sprout />}
                  label="Cultivation"
                  value={v.research.cultivation + ' / ' + rules.researchGoal}
                />
                <div className="actions">
                  <button className="primary" disabled={busy} onClick={restart}>
                    <RotateCcw />
                    Play again
                  </button>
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
                </div>
              </>
            ) : null}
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
                Founding uses {v.preview.cost} food. Your {v.preview.people} residents will start with{' '}
                {v.preview.food} food and {v.preview.timber} timber. Production starts on turn 2.
              </p>
              <button className="primary" disabled={busy || !name.trim()}>
                <Flag />
                Confirm founding
              </button>
            </form>
          )}
          {modal === 'journal' &&
            (!v.reports.length ? (
              <p>Your expedition has reached Alder Vale. Found a town to begin the chronicle.</p>
            ) : (
              v.reports.map((r) => <Record r={r} key={r.turn} />)
            ))}
          {modal === 'ledger' && (
            <>
              <Row label="Treasury" icon={<Coins />} value={v.accounts.treasury} />
              <Row label="Domestic funds" icon={<Coins />} value={v.accounts.domestic} />
              <Row label="Levy per town" value={v.policy.levy} icon={<Landmark />} />
              <Row label="Exchange" value={v.research.exchange} icon={<Pickaxe />} />
              <Row label="Cultivation" value={v.research.cultivation} icon={<Sprout />} />
              <p>
                The commercial outlook gives one starting insight in exchange. Your expedition carries
                food and timber separately from either coin balance.
              </p>
            </>
          )}
          {modal === 'restart' && (
            <>
              <p>This clears the current town and chronicle and returns to the first turn.</p>
              <button className="primary" onClick={restart}>
                Restart
              </button>
            </>
          )}
          {modal === 'help' && (
            <>
              <p>
                This two-turn opening lets you found a town and see its first harvest. Select a visible
                plot to inspect it. Use the crosshair to return home.
              </p>
              <p>
                Choose Found town, name the settlement and confirm. End turn 2 to let the residents work.
                Open the chronicle for a breakdown or verify the outcome by replaying your orders.
              </p>
              <Row icon={<Clock3 />} label="Scenario" value="First settlement" />
              <p>Travel and expansion are outside this opening. Reloading starts over.</p>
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
