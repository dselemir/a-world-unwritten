# A World Unwritten

A turn based strategy game about how nations acquire strengths, become dependent on them and learn to change course.

You settle beside a river. The farms support a second town and grain exports pay for imported metal. A neighbour offers a cheaper route through its territory. Do you spend the proceeds on workshops, survey the hills for a domestic supply, or keep a reserve in case relations sour? The choice should change what you see, what you can build and what your neighbours want from you.

**Playable milestone S1.0** — Found a town in Alder Vale and watch its first harvest. This is a two-turn local scenario. The other expedition is stationary and out of sight. Movement, generated worlds and complete matches are still to come.

## Run locally

Use Node.js 24 or later. From the repository root run the following.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Select visible plots to inspect them. Return to the expedition on B2, choose **Found town**, give it a name and confirm. Choose **End turn** for the first harvest. The chronicle explains the totals. **Verify replay** replays both turns and compares the complete state and events inside the worker. Play again or refresh to reset. No game data is stored yet.

To play from disk, run `npm run build` and open `dist/A-World-Unwritten.html` directly in a modern browser. The standalone file embeds the fonts, artwork, worker and licence notices. It does not require an account, server or network after download.

## Check the implementation

| Command | What it does |
| --- | --- |
| `npm run check` | Check the TypeScript types |
| `npm test` | Run Node fixtures, including F01–F03 |
| `npm run replay -- Alderford` | Print the accepted plans, full debug state and events in Node |
| `npm run build` | Type check and build both the site and standalone HTML |
| `npx playwright install chromium` | Install a Chromium binary once for automated browser checks |
| `npm run test:browser` | After building, compare the Vite client and offline file against Node |
| `npm run verify` | Run the full sequence of tests, type checks and builds |

For an existing Chromium installation set `CHROMIUM_PATH` to its executable. The browser tests start a temporary loopback Vite server. The normal UI only receives permitted observations. The full state and hidden expedition are intentionally available to the local test runner.

The rules live in `engine/index.ts`. The browser runs them in `src/game.worker.ts`. The terrain and buildings are original drawing routines. React handles controls, with Lucide icons and locally bundled Cinzel and Source Sans 3 fonts. The build extracts the dependency licences to `dist/THIRD-PARTY.txt`.

## What the first version should feel like

Explore unfamiliar terrain, found towns, put people to work and see projects take shape on the map. Review a short report, consult an advisor, change a priority or give an order, then end the turn. Standing decisions carry forward. A quiet turn can take one click.

A first match starts with one expedition and ends with a result the player can explain. It should be possible to win with a compact, productive nation. A larger neighbour should be dangerous, especially when you rely on its exports. Neither player should have to schedule deliveries.

## Read in the order that fits the task

| Question | Document |
| --- | --- |
| What decisions do we keep, automate or defer? | [Design and development policies](docs/POLICIES.md) |
| What happens when I end a turn? | [Stage 1 mechanics](docs/MECHANICS.md) |
| What does an advisor know and control? | [Advisors and institutions](docs/ADVISORS.md) |
| How do we run the same rules locally and online? | [Architecture](docs/ARCHITECTURE.md) |
| What should we implement next? | [Plan and progress](docs/PLAN.md) |
| How will we know whether it works? | [Acceptance and playtesting](docs/TESTING.md) |
| How should a coding agent work here? | [Repository instructions](AGENTS.md) |

**Next milestone** — Add movement, exploration and generated terrain while preserving the authored opening as a regression fixture. The full first release includes generated maps, opponents, diplomacy, trade, combat, research, a principal advisor and offline saves. See [the plan](docs/PLAN.md) for the steps in between.

All proposed numbers are starting points for experiments. No balance, performance or enjoyment claim has yet been demonstrated.
