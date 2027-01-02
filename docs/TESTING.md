# Acceptance and playtesting

F01–F03, W01–W03, E01 and E04 have automated fixtures in Node and Chromium. See [milestone evidence](PLAN.md). The other cases remain planned against the [candidate rules](MECHANICS.md). An automated fixture has a reproducible expected outcome. A playtest records evidence and uncertainty. Neither substitutes for the other.

## First fixture

Use a fixed 5 × 5 land grid with coordinates 0 through 4. Place the human at (1,1), another idle nation at (4,4), fertile plots at (1,1) and (1,2), and woods at (2,1). Start each expedition with four people, eight food and four timber. Use a commercial outlook for the human, a zero levy, no project, growth policy and selected cultivation research. Keep the second expedition still.

| ID | Action | Required observation |
| --- | --- | --- |
| F01 | Found at (1,1) on turn one | One town, four residents, seven food and four timber. No remaining human expedition. No production yet. Treasury and domestic balances both 12. The report explains one travel ration |
| F02 | Take a quiet second turn with two farmers, one woodcutter and one researcher under the fixture policy | Six food produced, four meals, nine food left, six timber left, no growth yet. One research insight and one practical cultivation insight. No resubmission of policy |
| F03 | Repeat F01 and F02 in browser and Node, reverse the order of submitted plans, try founding twice and submit a stale turn | Canonical state and ordered events agree for equivalent inputs. Invalid submissions have no extra cost or effect. Foreign expedition remains hidden |

## Functional cases

| ID | Fixture or change | Expected behaviour |
| --- | --- | --- |
| W01 | Walk two clear tiles, then enter a rough tile | Movement points respected. Newly seen terrain appears. Previously seen land is dated, with no live foreign updates |
| W02 | Generate the same seed twice and swap starting outlooks | Identical physical map. Outlook does not alter terrain. Each accepted start has reachable food and a path to timber |
| W03 | Two founders claim conflicting sites | Exactly one succeeds. The other retains people and cargo after rations. Reordering seats does not change the result |
| E01 | Give a town ample food but no housing, then test two successive shortages | Housing stops growth. Unmet meals logged. At most one resident lost after the two shortages |
| E02 | Give a workshop one smith, no opening ore and two ore produced this turn | No tools this turn. Next turn a smith can consume one of those ore for one tool |
| E03 | With 3 coins, attempt to reserve two 2-coin projects across towns | Conflict flagged before commit. No overdraft. Cancelling a valid reservation restores its spendable materials once |
| E04 | Move a two-coin levy into a treasury from a domestic balance of one. Then settle a funded market stall | Only one coin collected. Spending debits treasury and credits domestic balance exactly once. Combined funds reconcile |
| E05 | Complete an expedition, found another town and later recruit a formation | People and packed food transfer exactly once. Personnel never work twice. Reconcile residents, travellers, formations and documented changes |
| K01 | Complete a discovery with no deployment resources. Supply the inputs later | Knowledge persists, benefit starts only after installation. Repeating a survey does not produce unbounded practical learning |
| T01 | Use the worked trade example in the mechanics document | Two food shipped for four coins. Five food left with seller and three coins with buyer. Imports unavailable for current meals |
| T02 | Two sellers compete for one buyer's funds. Reverse submission order | Affordable shipments only. Same allocations, cash and report. No purchase financed by a simultaneous sale |
| T03 | End trade before dispatch, reopen peace and agree a new route | No delivery during war. Local production or a permitted alternative can relieve the shortage. No retroactive delivery |
| B01 | Change an unseen deposit and hidden enemy order while keeping the visible view fixed | With the same policy seed all bot plans, previews, advice and public reports before discovery remain identical |
| C01 | Equal supplied forces meet on open ground. Repeat with one legal supporter | First holds at 3 against 3. Second wins at 5 against 3. Support needs food and cannot also move |
| C02 | Cut the road to a formation four steps from home | Formation loses supply and cannot attack. A newly captured town cannot supply the attack that seized it |
| C03 | Two opposing forces enter an empty tile, then test retreat, capture and an attack on a supporter | No overlap or double combat. A directly attacked supporter loses its bonus. Personnel, assets, locked goods and treasury reconcile |
| A01 | Give the four advisor profiles identical observations during an import crisis | At least two defensible proposals across profiles. All costs and facts derive from the view. No action taken without consent |
| A02 | Dismiss, replace and then play without advice | Standing policies survive, the transition is previewed, factual warnings continue and no orders are forced |
| A03 | Vary publicly known success while leaving concealed facts unchanged | Public standing reflects attributed events. Unobserved conduct alone does not leak into public scores |
| G01 | Score a benchmark on turn 40, including a tie and an early elimination case. Continue a live campaign to turn 41 | Only the last eight benchmark turns count. The score does not force a live campaign to end. Check shared results and elimination |
| G02 | Compare a compact trader and an expanding rival. Try one-unit reciprocal shipments and passive play | Record whether scoring is trivial to manipulate. If it is, revise the experimental objective before approving it |
| G03 | Replay 100 small varied-seed campaigns locally and in the browser | Exact canonical outcomes for matching inputs. Any divergence or ledger failure blocks this gate and gets a saved regression case |
| O01 | Cache once, close, restart offline and continue play | No login or network required. Browser remains responsive. Bots can complete a match |
| O02 | Export, import and continue a saved turn. Try a corrupt file and an unknown version | Valid restore agrees with uninterrupted play. Invalid imports explain the problem and preserve the last good game |
| O03 | Interrupt an autosave and simulate storage exhaustion | Recover the prior checkpoint. Warn and offer export without erasing a valid save |

### E01 reproduction

Found at B2 and advance to turn 7. Confirm six residents, six food and full housing after turn 6. Repeat with abundant food to check that the housing limit holds. For a shortage, travel B2 → B4 → D4 and found on turn 3. Switch the reserve off before ending turn 5. Check the fifth resident begins eating on turn 6, two missed meals cost one resident in total and turn 9 reports recovery. Reverse the plans on replay. An unseen rival’s reserve policy must leave the domestic forecast unchanged.

### E04 reproduction

- With 23 treasury coins, one domestic coin, four workers and four timber at B2, order the stall and a levy of two. Expect one coin collected and two paid, closing at 22 and two. Confirm no merchant works until next turn. Refuse funding from predicted output. Refuse duplicate building and duplicate worker assignments.
- Switch between automatic and manual. Compare preview and committed accounts with the same observed input. Cancel an edit, inspect other tiles, apply another edit, replay after a loss and after market closure. The next idle resident must wait under manual control. A rival market cannot change visible balances.
- In Alder Vale fund a stall on turn 2 and levy two. End turn 8 with zero domestic funds. Lowering the levy alone leaves the stall closed. Pay two from the treasury. A merchant can return next turn. Verify the payment never repeats without another order.
- Run `node scripts/economy-trials.mjs`. Use 200 matched worlds, eight policies and 40 harvests per policy. Check all labour assignments, stocks, nonnegative cash, levy and settlement costs against forecasts. Compare automatic allocation with a scripted manual allocation. These are sensitivity checks. P01 still requires human play.

### Invariants after every turn

Audit stocks by good and location, cash across both accounts and partners, people across roles, equipment, reserved goods and unique occupancy. Require nonnegative balances. Every discrepancy must point to a production, consumption, birth, loss or transfer event. Re-run failed cases from the same input before tuning. Compare equivalent observations for leaks through errors, previews, logs and timing of reports.

## Is the game worth playing?

| ID | Experiment | Evidence and decision |
| --- | --- | --- |
| P01 | Play the same seeds with defaults, blind acceptance of advice, intervention only on warnings, active strategy and full manual optimisation | Measure outcome, action count, forced decisions and time. Look for a material benefit from strategy and little further benefit from repetitive allocation |
| P02 | Compare a predetermined plan with one allowed to adapt after receiving a credible warning. Repeat without warning and with perfect information as an experimental upper bound | Record score, shortages, survival, recovery time and how often the preferred action changes. Investigate if foreknowledge has almost no value or only one action ever works |
| P03 | Disable one mechanic at a time, then test key pairs. Rotate seats, outlooks and policies on matched seeds. Keep unused seeds for validation | Retain capabilities that change choices or improve understanding. Inspect the worst starts as well as averages. Separate weak bots from weak starting positions |
| P04 | Observe a first-time player and an experienced strategy player separately through first settlement, first crisis and a complete match | Record where they hesitate, what they can explain and whether they choose to play again. Resolve severe confusion or repeated administration before adding depth |

Start with tiny fixtures, then dozens of smoke runs. Use hundreds of paired games only after bots make credible decisions. Report sample sizes, distributions and uncertainty. Keep a holdout set. A fixed win-rate target is premature.

**Avoid hindsight bias.** For P02 choose the best fixed strategy on the development scenarios, freeze it and score it on held-out worlds. The adaptive strategy sees only the warnings available at that time. Do not pick the winning fixed plan separately after seeing each test outcome. Vary campaign length and delays to expose end-of-game artefacts.

### Short player interview

- What were you trying to achieve when you founded the second town?
- What changed most last turn and what caused it?
- When did you reject advice, and why?
- Which repeated action would you delegate?
- What would you do differently on the same map?

Initial usability hypotheses are a basic loop learned in roughly 15 minutes and routine turns of one to three minutes or less. Let important decisions take longer. Do not pressure testers to meet a timer.

### Later release checks

Before enabling private multiplayer, test membership, observation filtering, expired turns with everyone offline, retries after failure and duplicate concurrent triggers. Compare local and hosted results for identical accepted orders. Verify recovery and measured running costs. Before adding covert influence, show that clues are observable, accusations can be wrong and investigation has an opportunity cost. Before adding religious change, test both an adaptable institution and a defensive institution under the same pressures.
