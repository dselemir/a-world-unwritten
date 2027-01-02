# Design and development policies

These are the project commitments. The numerical choices in [MECHANICS.md](MECHANICS.md) are provisional. [PLAN.md](PLAN.md) records decisions and scope changes. [TESTING.md](TESTING.md) defines the evidence for each gate.

## Design commitments

1. **Make progress visible.** Exploration reveals options, projects alter the world and discoveries unlock actions. Each system should have a consequence a player can recognise on the map or in a short report.
2. **Make routine work optional.** Players can set priorities, keep direct control and reclaim individual tasks. The engine follows standing orders for labour, supply and permitted trade. If optimising deliveries every turn materially improves results, revisit the defaults.
3. **Preserve agency.** Good automation handles routine turns. Strategic decisions should matter when a route closes, an opportunity opens or a rival changes course. Give advance notice when the player could reasonably see a problem coming.
4. **Make success contingent.** Geography and philosophy influence opportunities. Neither fixes destiny. Test several ways to prosper from the same start, including a compact nation with no conquests.
5. **Use fair information.** Human and computer players face the same costs and uncertainty. Reveal what a nation knows, how recently it knew it and which conclusions are estimates.
6. **Keep institutions contextual.** No political, religious or economic system receives a universal historical ranking. Use capabilities, incentives and circumstances to produce outcomes.
7. **Protect continuity.** Play offline after initial caching. Resume a local game without an account. Future private multiplayer must progress without the owner hosting a machine.
8. **Create original material.** Write original rules, names, text, world generators and presentation. Record the origin and licence of any third party material.

## Player authority in Stage 1

| Decision | Standing behaviour | Requires an explicit order |
| --- | --- | --- |
| Food | Retain the selected reserve before exporting | Reduce the reserve target or permit exports |
| Labour | Reassign workers by priority or keep the chosen manual counts | Change mode, priority or counts |
| Domestic economy | Collect the chosen levy within available funds | Change the rate, construct a stall or pay households |
| Research | Continue the chosen project, retain unspent insight | Select a new research goal |
| Construction | Progress the queue when funded and supplied | Found a town, start or cancel a project |
| Trade | Fulfil accepted terms up to available funds and stocks | Offer, accept or end an agreement |
| Defence | Hold position and draw available supplies | Recruit, move, declare war or attack |
| Advisor | Explain and recommend | Appoint, replace, dismiss or adopt advice |

Show immediate costs before commitment. A changed policy persists until replaced. An order that cannot start should explain the constraint. An interrupted project retains completed work. Players can end a turn without accepting advice.

## Automation and exceptions

Choose control separately by activity and, where appropriate, by town. Direct orders and administrative automation obey the same rules. A standing order has no personality or corruption risk. In advisory mode a proposal requires acceptance. A discretionary mandate, once introduced, allows an appointed character to choose within explicit limits. Their philosophy and integrity may affect those choices. Dismissal ends the mandate and preserves administrative orders.

S1.2b supports manual and automatic labour, standing reserves and levy settings, and single-use payments and construction. Flag projected missed meals, unfilled jobs, idle workers and exhausted funds. Explain the consequences before commitment. End turn always advances just one turn.

For later solo play, advancing through quiet turns must be opt-in. Stop before an unsafe forecast, unaffordable order or decision outside the mandate. On resolution stop at the next planning screen after new contact, a discovered threat, completed construction or another selected event. Show why play paused, allow cancellation and keep a replayable order log. Never reveal a hidden event through an interruption. Timed tests use a separate turn budget. Campaigns have no compulsory turn limit.

## Test for adding a mechanic

Write down the decision it changes, what the player observes and what happens if they ignore it. Compare with a simpler version using the same starting world and orders. Keep the addition when it creates a worthwhile choice, a clearer consequence or a demonstrable improvement in play. Merge or defer it when a simpler mechanism produces the same experience. Check interactions before removal.

Example — An army that loses readiness beyond a road network may change where a player invades. Requiring a weekly cart order adds work without necessarily changing the invasion decision.

## Engineering and delivery

- Prioritise correctness, replayability, useful tests and enjoyable play over delivery speed. Plan by evidence, with no deadline attached to a gate.
- Write the acceptance example before the implementation. Keep simulation, presentation and storage separate. Put tuneable values in one versioned registry.
- Prefer a small integrated change over simultaneous changes to interdependent rules. Use an independent review for material changes to the engine, information boundaries or save compatibility.
- Automate repetition locally. Summarise simulation distributions and retain seeds for anomalies. Avoid generating reports for every successful run.
- Declare changed rules and save compatibility. Never silently reinterpret an existing campaign under new rules.
- Keep the initial release local. Future services have a zero recurring cost target for ordinary private use. Measure real resource consumption before adopting a paid dependency.

## Evidence and decisions

The active plan is the record of what exists. A design proposal, a code change and a demonstrated result are separate states. Update the affected rule, test and decision entry together. An automated check cannot establish whether a person enjoyed a match. A successful playtest cannot excuse a broken inventory ledger.
