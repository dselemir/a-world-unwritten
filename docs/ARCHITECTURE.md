# Architecture and operating modes

**Decision** — One portable TypeScript rules engine. Local play and large experiments must remain usable without an online service. The same engine will later resolve private games on a trusted server.

## Proposed package boundaries

| Boundary | Responsibility | Excludes |
| --- | --- | --- |
| Engine | Seeded world, state, rules, order validation, resolution, events and observed views | UI, network, filesystem, wall clock |
| Policies | Bots, advisor priorities and scenario strategies | Direct access to hidden world state |
| Browser | React with Vite, Canvas 2D for the first board, orders, accessible summaries and a Web Worker. Revisit PixiJS at map expansion | Independent game calculations |
| Local storage | Versioned IndexedDB saves and file import or export, cached PWA shell | Required sign in or cloud access |
| Experiments | Node.js runner for fixtures, paired seeds, metrics and regression replay | Hosted inference and paid simulation jobs |
| Online adapter, later | Identity, membership, authoritative state, deadlines and retries | A second implementation of the rules |

## Engine contract

The following signatures describe intent. Names and types can evolve at the first milestone.

```ts
generate(seed, rules, options) => World
observe(world, nation) => NationalView
propose(view, mandate, outlook) => Advice
plan(view, policy, randomStream) => Orders
validate(world, actor, orders) => AcceptedOrders | OrderErrors
resolve(world, acceptedByNation, rules) => { nextWorld, events }
project(events, nation, before, after) => PublicReport
```

Keep authoritative checks separate from messages shown to the player. A rejected order must not reveal an undiscovered opponent. Permute the input collection and compare output. Validation, previews and cancelled actions must never consume resolution randomness.

### Minimum durable record

- Match ID, schema and rules versions, seed, turn, deterministic stream state or derivation keys and active seats.
- Tile coordinates and terrain, occupancy, deposits, development, nations, public and private accounts, towns, people, inventories, projects, forces and technologies.
- Standing policies, offers, agreements, appointments, observations with age, score history and terminal state.
- Immutable accepted orders by turn and a compact journal of causal events. Keep replay checkpoints at measured intervals.

Use stable IDs and canonical key ordering. Preserve integer units and explicit rounding. Emit cause, affected entity, change, contributing factors, visibility and any useful response. A report must explain the change using permitted facts.

## Local first

Load assets and rules together. Mark a version available offline only when installation is complete. Run the world and bot planning off the UI thread. Write a new checkpoint in a transaction, keep the last good one and test recovery from interrupted writes. Offer a versioned export and a validated import that leaves the current game intact on failure.

On unknown versions, explain the compatibility issue and preserve the original save. Test a browser restart in airplane mode after a full first load. Browser storage may be evicted. Explain backup options and offer export before a migration. Local ownership allows inspection of a save, so local campaigns cannot establish trusted online rankings.

## Later private multiplayer

Plan for up to nine nations including humans and bots, live or asynchronous. Use Cloudflare Pages for the client, Neon Auth and PostgreSQL for identity and durable records, Google Cloud Run for resolution, and Cloud Scheduler for deadlines. These are design choices pending a small deployment test. No provisioned infrastructure is assumed.

1. Authenticate the participant and verify membership, seat and expected turn version. Return only that participant's authorised observation.
2. Keep plans private until lock. Last ready and deadline triggers call the same resolver. Missing players retain disclosed standing orders. Room ownership is administrative only.
3. Freeze a versioned input set. Claim the turn once, compute with pinned rules and commit through a version check and unique match plus turn key. A retry returns the committed result. Recovery may repeat calculation but never duplicate effects.
4. Persist before notifying participants. Filter reports, histories, errors and replays. Never send a full hidden map to a multiplayer client.
5. Test all players offline, concurrent final submissions, duplicate scheduler delivery, interrupted computation, reconnect and cross-runtime replay.

Keep cloud backup optional and separate from competitive games. Before hosting, measure cold starts, CPU, traffic, snapshot growth, retention and database recovery using several private games. Check current provider terms, quotas and actual costs. A zero cost target is an operating goal, not a guarantee.
