# A World Unwritten

A turn based strategy game about how nations acquire strengths, become dependent on them and learn to change course.

You settle beside a river. The farms support a second town and grain exports pay for imported metal. A neighbour offers a cheaper route through its territory. Do you spend the proceeds on workshops, survey the hills for a domestic supply, or keep a reserve in case relations sour? The choice should change what you see, what you can build and what your neighbours want from you.

**Playable milestone S1.2b** — Explore Alder Vale or generate a 24 × 16 world. Compare settlement sites, find the Tarn and found a town. Manage labour, tax, markets, food reserves and growth. There is no victory condition yet. The rival stays put in the browser. Simultaneous claims are exercised in the tests.

## Run locally

Use Node.js 24 or later. From the repository root run the following.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Choose **Compare sites** or select a gold dot for a travel preview. In Alder Vale, move to B4 and then D4 to meet the Tarn. Move back to B4 and check the dated sighting. Travel spends one food per turn. Founding costs one food if available. Choose **Found town**, name it, confirm and **End turn** for the first harvest. Open **Chronicle** to see the calculations and **Verify replay** to check the recorded turns.

Use **New world** to try a seed such as `vale-1`. You start in the west. Try higher column letters to search eastwards. A + in the site comparison means a neighbouring plot is still unknown. Use **New world** to restart the same seed or return to Alder Vale. Refreshing returns to Alder Vale. No game data is stored yet.

To play from disk, run `npm run build` and open `dist/A-World-Unwritten.html` directly in a modern browser. The standalone file embeds the fonts, artwork, worker and licence notices. It does not require an account, server or network after download.

## Try two settlement strategies

- Found at B2 in Alder Vale and keep **Protect one turn**. Expect five residents after turn 3 and six after turn 6. At the housing limit all surplus stays in storage.
- Restart in Alder Vale and travel to B4, then D4. Found on turn 3. Four residents can live on the harvest. Keep the reserve to stay at four or choose **Allow spending** before ending turn 5 to add a fifth. The preview shows how many people the fields can feed. With five, expect a shortage on turn 7, a loss on turn 8 and recovery on turn 9.

Select either policy to preview the result at no cost. **End turn** commits the choice for this and future turns. The reserve limits spending on growth only. People always eat first. The chronicle lists recent outcomes first and shows the food balance.

## Run a town

Open **Town orders**. Choose an automatic priority or select **Manual** to set job counts. Compare the food, research, timber and cash forecasts. **Apply orders** stages your choices. **End turn** commits them. New residents join the workforce next turn under automatic control. Under manual control they wait for an assignment.

Try **Commerce**, a two-coin levy and **Build market stall** on turn 2 at B2. The stall pays two coins to households and consumes two timber. Merchants can work from turn 3. By the end of turn 8 all 24 coins are in the treasury. Set the levy to zero and choose **Pay households 2 coins**. Merchants can return the following turn. Check the chronicle for the transfers. The transaction happens once.

Alder Vale begins with no tax. Generated towns start with a levy of one. A positive standing levy can exhaust domestic funds. The small market is experimental and exchange insight has no deployable benefit yet.

## Check the implementation

| Command | What it does |
| --- | --- |
| `node scripts/trials.mjs` | Audit 16,000 settlement turns and run the 64,000 economic turns below |
| `node scripts/economy-trials.mjs` | Compare four automatic priorities, a manual strategy, tax and reserves on 200 matched worlds |
| `npm run check` | Check the TypeScript types |
| `npm test` | Run F01–F03, W01–W03, E01 and E04 |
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

**Next milestone** — S1.2c introduces multi-turn construction, reservations, mines and workshops. Research deployment and a second settlement follow. The full first release includes generated maps, opponents, diplomacy, trade, combat, research, a principal advisor and offline saves. See [the plan](docs/PLAN.md) for the steps in between.

All proposed numbers are starting points for experiments. No balance, performance or enjoyment claim has yet been demonstrated.
