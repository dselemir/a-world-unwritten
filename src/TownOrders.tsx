import { useState } from 'react'
import { priorities, roles, workforce, marketBlock, type Workers } from '../engine/economy.ts'
import { previewTown, type TownOrder, type Harvest } from '../engine/settlement.ts'
import { rules, type View } from '../engine/index.ts'

const labels = {
  farmers: 'Farmer',
  woodcutters: 'Woodcutter',
  researchers: 'Researcher',
  merchants: 'Merchant',
}
const descriptions = {
  growth: 'Use extra fields, then gather timber and study.',
  construction: 'Gather timber before working extra fields.',
  commerce: 'Staff the stall first when the town has domestic funds.',
  research: 'Assign a researcher before working extra fields.',
}

export function warnings(report: Harvest, market: boolean) {
  return [
    report.idle > 0 && report.idle + ' idle',
    report.unfilled > 0 && report.unfilled + ' unfilled',
    !report.closing.domestic &&
      (market
        ? 'Domestic funds depleted. Restore the market in Town orders.'
        : 'Domestic funds depleted.'),
    !report.closing.treasury && 'Treasury empty.',
  ]
    .filter(Boolean)
    .join(' · ')
}
export function TownOrders({
  v,
  draft,
  apply,
}: {
  v: View
  draft: TownOrder
  apply: (order: TownOrder) => void
}) {
  const [edit, setEdit] = useState(draft)
  const home = v.home
  if (home.kind !== 'town') return null
  const { town, stores } = home
  const labour = edit.labour ?? town.labour
  const levy = edit.levy ?? town.levy
  const { limits } = workforce(v.tiles, home, town.market, v.accounts.domestic)
  const block = marketBlock(town.market, stores.timber, v.accounts.treasury)
  const update = (patch: TownOrder) => setEdit({ ...edit, ...patch })
  const r = previewTown(v.tiles, home, v.turn, v.accounts, edit)
  const assigned: Workers = {
    farmers: r.jobs.farmers,
    woodcutters: r.jobs.woodcutters,
    researchers: r.jobs.researchers,
    merchants: r.jobs.merchants,
  }
  const auto = typeof labour === 'string'
  const canBuild = !block && (auto || (!!r.idle && !r.unfilled))
  const warning = warnings(r, town.market || !!edit.buildMarket)
  return (
    <div className="orders">
      <fieldset className="reserves">
        <legend>Labour · {stores.people} residents</legend>
        <div>
          <button
            aria-pressed={auto}
            onClick={() =>
              !auto && update({ labour: typeof town.labour === 'string' ? town.labour : 'growth' })
            }
          >
            Automatic
          </button>
          <button aria-pressed={!auto} onClick={() => auto && update({ labour: assigned })}>
            Manual
          </button>
        </div>
      </fieldset>
      {auto ? (
        <>
          <div className="focus-grid">
            {(Object.keys(priorities) as (keyof typeof priorities)[]).map((f) => (
              <button key={f} aria-pressed={f === labour} onClick={() => update({ labour: f })}>
                {f[0]!.toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <p>
            After reserving a builder if ordered and covering meals,{' '}
            {descriptions[labour].toLowerCase()}
          </p>
        </>
      ) : (
        <p>Keep these counts each turn. New residents wait for work. Unavailable jobs pause.</p>
      )}
      {roles.map((role) => (
        <div key={role} className="job">
          <span>
            {labels[role]}
            {role === 'merchants' && !limits.merchants && (
              <small>{town.market ? 'No funds' : 'No stall'}</small>
            )}
            {role === 'woodcutters' && !limits.woodcutters && <small>No woods</small>}
          </span>
          {!auto && (
            <button
              aria-label={'Remove ' + labels[role].toLowerCase()}
              disabled={!assigned[role]}
              onClick={() => update({ labour: { ...assigned, [role]: assigned[role] - 1 } })}
            >
              −
            </button>
          )}
          <strong>
            {assigned[role]} / {limits[role]}
          </strong>
          {!auto && (
            <button
              aria-label={'Add ' + labels[role].toLowerCase()}
              disabled={!r.idle || assigned[role] >= limits[role]}
              onClick={() => update({ labour: { ...assigned, [role]: assigned[role] + 1 } })}
            >
              +
            </button>
          )}
        </div>
      ))}
      {!town.market && (
        <>
          <button
            className="build"
            aria-pressed={!!edit.buildMarket}
            disabled={!edit.buildMarket && !canBuild}
            onClick={() => update({ buildMarket: !edit.buildMarket })}
          >
            {edit.buildMarket ? 'Cancel market stall' : 'Build market stall'}
          </button>
          <p>
            {block ??
              (!canBuild && !edit.buildMarket
                ? 'Release a worker for construction.'
                : 'One builder, ' +
                  rules.market.coins +
                  ' coins and ' +
                  rules.market.timber +
                  ' timber this turn. From next turn a merchant earns exchange insight while domestic funds remain.')}
          </p>
        </>
      )}
      {town.market && v.accounts.domestic === 0 && (
        <>
          <button
            className="build"
            disabled={v.accounts.treasury < rules.reliefCoins}
            aria-pressed={!!edit.relief}
            onClick={() => update({ relief: !edit.relief })}
          >
            {edit.relief
              ? 'Cancel household payment'
              : 'Pay households ' + rules.reliefCoins + ' coins'}
          </button>
          <p>A one-off payment reopens the stall next turn. Lower the levy to keep it open.</p>
        </>
      )}
      <fieldset className="reserves">
        <legend>Levy per productive turn</legend>
        <div>
          {rules.levies.map((n) => (
            <button key={n} aria-pressed={levy === n} onClick={() => update({ levy: n })}>
              {n} {n === 1 ? 'coin' : 'coins'}
            </button>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" className={'outlook' + (r.unmet || warning ? ' risk' : '')}>
        <div className="projection">
          <span>
            Treasury{' '}
            <strong>
              {v.accounts.treasury} → {r.closing.treasury}
            </strong>
          </span>
          <span>
            Domestic{' '}
            <strong>
              {v.accounts.domestic} → {r.closing.domestic}
            </strong>
          </span>
        </div>
        <p>
          {r.collected} collected · {r.paid} paid
        </p>
        <p>
          Food {r.openingFood} → {r.closingFood} · Timber {stores.timber} →{' '}
          {stores.timber + r.timber - r.timberUsed}
        </p>
        <p>
          Cultivation +{r.study + r.practice} · Exchange +{r.exchange}
        </p>
        {r.unmet > 0 && <p>Missed meals this turn · {r.unmet}</p>}
        {warning && <p>{warning}</p>}
      </div>
      <button className="primary" onClick={() => apply(edit)}>
        Apply orders
      </button>
      <p>End turn commits your choices. Labour and levy persist.</p>
    </div>
  )
}
