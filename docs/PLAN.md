# Delivery plan and decision log

**Current position** — S1.2a merged into main. S1.2b passed local E04 checks. Review the change and check hosted verification before starting S1.2c. Human evaluation of a complete match remains open. Dates are deliberately open. Advance when the exit evidence is recorded.

## Stage 1 objective

A player can open a generated world, explore it, found and develop settlements, encounter rivals, trade, research, fight or stay peaceful, consult an advisor, save offline and finish a game. The same engine can replay that match without the interface. This baseline lets us compare later additions against a game people have actually played.

The [mechanics](MECHANICS.md) describe a candidate baseline. Use [architecture](ARCHITECTURE.md) for boundaries and [testing](TESTING.md) for each check below. Keep the interface playable as the engine grows.

## Work in order

| Milestone | Player outcome and engineering work | Evidence required to close | State |
| --- | --- | --- | --- |
| S1.0 First turn | View an expedition on a fixed 5 × 5 world, found a town, inspect the report, end a quiet turn | F01–F03 pass in a browser and headless runner. Same state on replay | Passed |
| S1.1 Exploration | Move, reveal tiles, compare sites, find another nation. Add seeded terrain and starting position checks | W01–W03 pass. Save a rejected seed with its reason | Passed |
| S1.2 Development | Feed a town, choose a priority, survey, build a project, research and deploy a discovery. Settle a second site | E01–E05 and K01 pass. Demonstrate a shortage and a visible recovery | In progress |
| S1.3 Neighbours | Contact another nation, agree trade, receive supplies, handle interruption. Use simple economic and security bots | T01–T03 and B01 pass. Demonstrate two responses to lost supply | Planned |
| S1.4 Conflict and advice | Recruit, supply, fight, make peace and transfer territory. Hire, consult and dismiss one advisor | C01–C03 and A01–A03 pass. No disclosure of hidden orders | Planned |
| S1.5 Complete match | Play against three bots, see the end result and replay. Finish offline loading, save recovery and export | G01–G03 and O01–O03 pass. One peaceful and one military campaign completed | Planned |
| S1.6 Baseline review | Tune defaults, investigate exploits, test with people, compare decision strategies. Retain a baseline build | P01–P04 run and results reviewed. Record unresolved weaknesses and the next experiment | Planned |

### S1.2 increments

| Increment | Work | Evidence | Status |
| --- | --- | --- | --- |
| a | Continuous town turns, food, growth and housing | E01, paired trials and offline recovery | Merged in #3 |
| b | Labour priorities, jobs, domestic balances and levy | E04, including spending and reconciliation | Local checks passed |
| c | Projects, material reservations, mines and workshops | E02 and E03 | Next |
| d | Surveys, knowledge and deployment | K01 | Planned |
| e | Expeditions, second settlement and transfers | E05, with recruitment confirmed in S1.4 | Planned |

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
| D05 | Proposed | Four nations, square grid, abstract turns, four goods, provisional scoring and a 40-turn test checkpoint | First complete human and automated games |
| D06 | Proposed | Simple cash pools and contract prices before richer markets | Repeated stalls or effortless growth in the economic fixtures |
| D07 | Proposed | Direct support order to break equal-strength defensive stalemates | C01–C03 show unavoidable breakthroughs or permanent deadlock |
| D08 | Implemented for S1.0 | Use Canvas 2D for the small fixed board and bundle a classic worker for direct local file playback | Compare PixiJS when generated worlds and camera movement make the additional dependency worthwhile |
| D09 | Implemented for S1.0 | The first fixture requires founding on turn 1 then keeping policy on turn 2. B2 is the display name for (1,1). Stop after the harvest | Travel added in S1.1. Multiple simultaneous player orders remain for development |
| D10 | Implemented for S1.1 | Keep the 5 × 5 opening as default. Generate 24 × 16 worlds on demand with two nations, a western player and a stationary eastern neighbour. Require a route to contact with at least one ration remaining | Introduce active opponents at S1.3 and four seats by S1.5 |
| D11 | Implemented for S1.1 | A destination commits one travel turn. Use a stable path through visible land, observe at turn boundaries and date records by planning turn. Mark incomplete forecasts. Stop after the first harvest, even after a long journey | Add persistent development and shortage rules in S1.2 |
| D12 | Implemented for S1.1 | Use the existing canvas centred on the expedition. Keep a list of earlier observations. Intersecting movement paths award passage to one seeded winner, with both sides paying travel costs | Revisit camera controls with a second settlement and passage with formal battle rules |
| D13 | Implemented for S1.2a | Continuous harvests, a one-turn reserve by default and optional spending on growth | Add uses for labour and compare reserves again |
| D14 | Agreed | No compulsory turn limit. Turn 40 is a benchmark. A live campaign can continue past a result | G01 and first campaigns |
| D15 | Implemented for S1.2b | Manual job counts or automatic priorities by town. Levy and reserve persist independently. Explicit payments and construction last one turn. Advisory mandates and advancing to an exception remain future work | Second settlement, advisors and quiet-turn tests |
| D16 | Experiment | A market stall takes one builder, two timber and two opening treasury coins. A funded merchant produces one exchange insight. A player can return two coins to households when the market runs dry | Replace the single-turn experiment with the project system. Recheck the need for relief when other public spending exists |

## S1.2b evidence

- Baseline #2 and #3 merged. GitHub verified both merge commits on main. The S1.2b candidate is build 0.4.0, rules `economy.1`, schema 4. It rejects prior states. No migration or persistent saves yet.
- Local evidence from a clean locked install on Node 24 includes 24 tests, type checking, production build, Chromium at 1360 × 840 and the offline build at 1280 × 720, 390 × 844 and 320 × 640. E04 exercises preview, cancellation, use of a builder, tax, manual assignment, return to automatic control and replay. The 390-pixel test depletes funds, pays households and resumes the merchant. Reversing submissions and changing hidden rival orders leave player results intact.
- E04 with 23 treasury coins and one domestic coin collected one of two requested coins and paid two once, closing at 22 and two. A market built on turn 2 at B2 under a two-coin levy ran out of domestic funds after turn 8. Cutting the levy alone could not restore funds. A two-coin payment restores activity the following turn. Continuous play and reversed replay reached planning turn 43.
- The baseline 16,000 town turns and 64,000 economic turns use `trial-0` through `trial-199`. Each economic run founds immediately, orders a market on the first productive turn and plays 40 harvests. All labour, cash, physical stock and preview checks passed. The table gives totals across 200 towns per row, with the food reserve protected unless indicated. The scripted manual policy fills farms, merchant, researcher and woodcutter in that order each turn.

| Labour | Levy | Idle worker turns | Timber produced | Researcher turns | Merchant turns | Missed meals |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Growth | 0 | 7,161 | 9,280 | 7,884 | 6,924 | 0 |
| Construction | 0 | 7,161 | 9,280 | 7,884 | 6,924 | 0 |
| Commerce | 0 | 7,161 | 9,280 | 7,008 | 7,800 | 0 |
| Research | 0 | 7,161 | 9,048 | 8,000 | 6,924 | 0 |
| Manual | 0 | 7,161 | 7,296 | 8,000 | 7,800 | 0 |
| Commerce | 1 | 11,841 | 9,280 | 7,528 | 2,600 | 0 |
| Commerce | 2 | 13,101 | 9,280 | 7,668 | 1,200 | 0 |
| Commerce without reserve | 0 | 7,473 | 9,280 | 7,108 | 7,800 | 158 |

- Manual management gained insight at the cost of timber. The one- and two-coin levies raised the same total across 40 harvests, but two depleted funds faster. With no relief or new projects, both eventually closed all markets. No winning strategy follows from these totals. Exchange has no deployment yet and the starting treasury already buys the only project. The merchant funding threshold and benefit are provisional.
- Growth and Construction behave differently for two people on fertile B2, but had identical totals in every measured column on standard starts. In S1.2c compare both under competing project demand. Consolidate them if the priorities still make no material difference. Use the same runs to test whether a fifth worker helps construction and whether public spending sustains markets. Physical devices, independent review, hosted checks on this increment and human playtesting remain open.

## S1.2a evidence

- Build 0.3.0 follows merged PR 1 at `e7a8695`. Rules `settlement.1`, schema 3. Earlier states are rejected. There is no save migration or end condition in this increment. Research still accumulates without deployment.
- D13. Remove the first-harvest stop. Store food streaks, the housing limit and the reserve on each town. The default reserve funds one turn for the **larger** population after a birth. A zero reserve is an explicit, persistent order. Revisit the two choices when exports or additional uses for labour exist.
- E01. B2 grows from four to five on turn 3, then reaches six on turn 6. D4 with a protected reserve stays at four. Releasing the reserve on turn 5 grows the town to five. One meal goes unmet on each of turns 7 and 8. The town loses one resident, then feeds all four on turn 9. Observed outcomes match the preview. A separate fixture checks the one-resident floor and recovery between shortages.
- Run `npm ci`, install Chromium as in the README, then `npm run verify` and `node scripts/trials.mjs`. Node 24 with external Chromium 158. The local suite covers 17 Node tests, a production build, the Vite client and the offline file. Browser checks exercise the standing policy, cost-free previews, growth, housing, losses, recovery and replay. Physical devices, other browsers and independent human review are outstanding.
- The 200 paired seeds `trial-0` to `trial-199` each run two founding strategies and two reserve settings for 20 harvests. All 16,000 turns check the forecast and the food, people, timber and cash balances. When settling immediately, protecting food produced 294 births and zero losses. Allowing spending produced 373 births and 79 losses, with 158 missed meals. All 79 shortages ending in a loss were followed by recovery. Both groups ended with the same total population.
- The long walk exhausted all 200 expeditions' rations. Both policies then produced 284 births, five losses and 14 missed meals. The protected group grew more slowly. This stress case measures scripted behaviour only.
- Next experiment for S1.2b. Measure productive jobs and idle residents on these seeds. The first four residents already fill all starting jobs in many towns, so faster growth currently has limited value. Test whether changing priorities and using surplus labour makes earlier growth worthwhile before tuning food costs.

## S1.1 evidence

- Build 0.2.0 follows local S1.0 commit `afc11fd`. Rules `exploration.1`, schema 2. No save import. The fixed opening retains its historical inputs and outcomes. Give replay the same starting world for a generated game.
- Run `npm run verify` and `node scripts/trials.mjs` with the setup below. Twelve Node cases include reversed submissions and swapped seat assignments. The browser exercises the original opening and travel in both Vite and the standalone file. Full contested outcomes are compared across Vite and Node.
- W01. Move B2 → B4 in one turn. B5 is woodland and costs a full turn. Alternatively move B4 → D4, see the Tarn at E5 on planning turn 3 and return to B4. The dated turn 3 record survives changes to unseen cargo and terrain. A recovery fixture uses the final ration entering C2, returns one step and founds without food.
- W02. In `vale-1`, walk G10 → H10, found Alderford and end the next turn. Expected and observed closing stores are four residents, seven food and six timber. Candidate zero of `vale-0` puts the rival on unsuitable ground. Candidate seven passes. Initial `vale-2` has disconnected land. Initial `trial-568` would exhaust rations before contact. Test the rejection reasons directly.
- W03. Claim B2 and B4 on the same turn. One founder succeeds and both retain four people, seven food and four timber. An initial implementation let seat assignment determine the winner. Sorting by permanent nation identity fixes this. Keep the swapped seat regression.
- Smoke runs on `trial-0` through `trial-199` independently checked both starts for food, connectivity and access to woods. All 200 scripted walks settled and reached a harvest. The largest retry count was 31 for `trial-188`. The arbitrary walk met the Tarn once and the eastward policy 124 times. These are scripted behaviours. Human discovery and enjoyment remain untested. No physical phones or non-Chromium browsers tested.
- Next action — write E01 with a full housing cap, then two consecutive shortages and recovery. Separate the end of the opening from the count of fully fed turns. Preserve F01–F03 and W01–W03.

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
