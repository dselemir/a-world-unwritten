# Delivery plan and decision log

**Current position** — S1.0 passed its automated acceptance checks. Start S1.1 next. Human evaluation of a complete match remains open. Dates are deliberately open. Advance when the exit evidence is recorded.

## Stage 1 objective

A player can open a generated world, explore it, found and develop settlements, encounter rivals, trade, research, fight or stay peaceful, consult an advisor, save offline and finish a game. The same engine can replay that match without the interface. This baseline lets us compare later additions against a game people have actually played.

The [mechanics](MECHANICS.md) describe a candidate baseline. Use [architecture](ARCHITECTURE.md) for boundaries and [testing](TESTING.md) for each check below. Keep the interface playable as the engine grows.

## Work in order

| Milestone | Player outcome and engineering work | Evidence required to close | State |
| --- | --- | --- | --- |
| S1.0 First turn | View an expedition on a fixed 5 × 5 world, found a town, inspect the report, end a quiet turn | F01–F03 pass in a browser and headless runner. Same state on replay | Passed |
| S1.1 Exploration | Move, reveal tiles, compare sites, find another nation. Add seeded terrain and starting position checks | W01–W03 pass. Save a rejected seed with its reason | Next |
| S1.2 Development | Feed a town, choose a priority, survey, build a project, research and deploy a discovery. Settle a second site | E01–E05 and K01 pass. Demonstrate a shortage and a visible recovery | Planned |
| S1.3 Neighbours | Contact another nation, agree trade, receive supplies, handle interruption. Use simple economic and security bots | T01–T03 and B01 pass. Demonstrate two responses to lost supply | Planned |
| S1.4 Conflict and advice | Recruit, supply, fight, make peace and transfer territory. Hire, consult and dismiss one advisor | C01–C03 and A01–A03 pass. No disclosure of hidden orders | Planned |
| S1.5 Complete match | Play against three bots, see the end result and replay. Finish offline loading, save recovery and export | G01–G03 and O01–O03 pass. One peaceful and one military campaign completed | Planned |
| S1.6 Baseline review | Tune defaults, investigate exploits, test with people, compare decision strategies. Retain a baseline build | P01–P04 run and results reviewed. Record unresolved weaknesses and the next experiment | Planned |

### First coding assignment (completed)

1. Initialise the TypeScript workspace, shared rules package, browser client and local runner. Include reproducible setup, type checking, testing and run commands in the README.
2. Write F01 as a failing fixture. Add only the records needed for founding, observations, validation, reservations, town creation and turn advancement. Keep the second faction inert and outside sight.
3. Implement a visible founding preview and a legal order. Display the result and a turn report. Wire a quiet turn into the same resolver. Use a small deterministic fixture and a browser worker from the start.
4. Add F02 and F03. Demonstrate that the browser and runner agree. Include the fixture, test results and a short manual reproduction in the milestone record.
5. Leave world generation, a production dashboard, online accounts and detailed bot planning for their listed milestones. Proceed when the gate passes.

## Beyond the baseline

| Stage | Question | Smallest useful comparison |
| --- | --- | --- |
| 2. Economic and technological depth | Does specialisation create credible reasons to change course? | Fixed research versus learning through activity. Simple exchange versus constrained supply, extraction and richer investment |
| 3. A changing world | Can players anticipate a threat and recover in more than one way? | Same basin with and without a gradual drought. Then add health, education and migration separately |
| 4. Power and institutions | Does advice, trust or political authority change decisions? | Vary leader, popularity, influence and perceived threat while keeping the external situation fixed. Later test corruption, religion, intelligence and counterplay |
| Private multiplayer | Can friends finish a fair match without a human host online? | After the local baseline, test one two-player deadline and replay, then mixed sessions up to nine nations |

Multiplayer can proceed independently of stages 2–4 once the local baseline is stable. Keep it out of the initial implementation. Defer detailed elections, individual demographics, large technology catalogues, extensive eras, a council and elaborate visual production until their strategic value is demonstrated.

## Decision log

| ID | Status | Decision | Revisit when |
| --- | --- | --- | --- |
| D01 | Agreed | A World Unwritten. A private playing experience with a public project repository | Product naming changes |
| D02 | Agreed | Prioritise an end-to-end local game alongside a headless simulation runner | A gate exposes a genuine dependency |
| D03 | Agreed | Shared portable rules, local offline solo play and later server authority online | Cross-runtime or hosting tests expose a blocker |
| D04 | Agreed | One principal advisor. Preserve final player authority. Add political depth incrementally | Delegation trials establish a reason for more roles |
| D05 | Proposed | Four nations, square grid, abstract turns, four goods, a 40-turn cap and provisional scoring | First complete human and automated games |
| D06 | Proposed | Simple cash pools and contract prices before richer markets | Repeated stalls or effortless growth in the economic fixtures |
| D07 | Proposed | Direct support order to break equal-strength defensive stalemates | C01–C03 show unavoidable breakthroughs or permanent deadlock |
| D08 | Implemented for S1.0 | Use Canvas 2D for the small fixed board and bundle a classic worker for direct local file playback | Compare PixiJS when generated worlds and camera movement make the additional dependency worthwhile |
| D09 | Implemented for S1.0 | The first fixture requires founding on turn 1 then keeping policy on turn 2. B2 is the display name for (1,1). Stop after the harvest | Add travel and a general order queue in S1.1 |

## S1.0 evidence

- Build 0.1.0, rules `first-turn.1`, schema 1, authored scenario `alder-vale`. No random gameplay draws. The artwork has its own deterministic decoration stream.
- Reproduce with `npm ci`, `npx playwright install chromium`, `npm run verify` and `npm run replay -- Alderford`. The checked run used Node 24 and an external Chromium 158 binary through CHROMIUM_PATH.
- With no levy and a commercial outlook, found Alderford at B2. Four people, seven food and four timber remain. End the next turn without changing priorities. Four residents eat four of six harvested food. The town closes with nine food, six timber and two cultivation insights. Both coin balances remain at twelve. Expected and observed values agree.
- Node tests cover F01 through F03. Browser tests compare complete states and reports using reversed submission order, check rejection of invalid orders and play through the worker interface. The offline file was exercised at 1280 × 720, 390 × 844 and 320 × 640 in Chromium. The development server ran at 1360 × 840.
- A module worker failed from a local file. Bundling a classic worker fixed the issue. Retain the offline checks. Other browser engines and physical phones are untested.
- Next change — implement W01 movement and dated observations. Keep the current authored seed unchanged before adding generated starts and contested sites.

## Milestone record template

Copy one entry per completed gate. Leave a failed gate open, retain the seed or reproduction and continue independent work.

- Milestone, commit, rules and schema versions
- Checks run and exact commands
- Seed, starting configuration and input orders
- Expected outcome, measured outcome and player-visible explanation
- Failures, impact, regression fixture and remaining uncertainty
- Decision, owner of next change and next unblocked task
