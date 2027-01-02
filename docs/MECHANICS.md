# Stage 1 mechanics

**Proposed rules v0.1** · This is a first playable ruleset for A World Unwritten. Every value below is an experiment. Keep the named interactions, tune or replace the numbers after [controlled trials](TESTING.md). One turn is an abstract interval. Stage 1 covers one development period.

## What the player sees

Open on the map with the selected expedition, visible terrain and a settlement preview. After founding, show treasury, food cover, current project, research and any immediate threat. A player can inspect the supporting accounts without opening them to end a turn.

Example report — “The eastern route delivered 2 of 4 grain. Road capacity was the constraint. Stores cover one more turn at current demand.” Offer actions to improve the road, change labour priority or seek another partner. Only identify a foreign cause if the nation can observe it.

## A complete match

Start with one human, three computer nations and a seed. First use a fixed test world. The playable release generates maps and supports replay by seed. Each nation starts with one expedition carrying four people, eight food and four timber, plus a treasury of 12 coins and a pooled domestic trading balance of 12 coins. All have the same legal moves.

| Opening decision | Opportunity | Cost or exposure |
| --- | --- | --- |
| Settle on a floodplain | Strong food surplus | May rely on imported metal |
| Settle near wooded hills | Early construction and prospecting | Fewer people available to farm |
| Settle at a river crossing | Access to more partners | Dependent on maintaining the route |

Use commercial, agricultural, engineering and scholarly starting outlooks. As a first experiment give one point of initial progress in the relevant field, never an exclusive unlock. Rotate outlooks across starts. Advisor personality is separate.

## Turn contract

| Phase | Operation | Timing rule |
| --- | --- | --- |
| 1. Observe | Publish the last committed national view, offers, reports and warnings | All actors plan from the same snapshot |
| 2. Plan | Edit standing priorities and queue orders, including an empty turn | Previews distinguish certain costs from forecasts |
| 3. Commit | Check ownership, legality and resources, lock accepted orders | Reject conflicting orders before resolution, never charge twice |
| 4. Establish | Apply policies, accepted treaties, declarations, founding and project reservations | New towns enter production next turn. Founders use their travel ration this turn |
| 5. Produce | Determine workforce, allocate jobs, charge opening inputs and post outputs | New basic output can feed people or trade now. Workshop inputs come from opening stocks |
| 6. Allocate | Feed households, reserve food for formations, honour eligible trade, then supply projects | Protected export reserves apply after local needs. Imports enter stock after growth |
| 7. Develop | Post tax receipts, advance funded projects and research | Spend only funds available when committed. New capabilities begin next turn |
| 8. Resolve field orders | Move, fight, apply losses and transfer control | Use opening forces and delivered supply. Captured stores cannot fund the attack |
| 9. Close | Update growth, shortages, observations, advisor record and victory | Reconcile balances, emit events and commit one new snapshot |

Resolve competing claims as a batch. Use a stable, seeded lottery for indivisible ties with a key based on the turn, event type and location. Sort candidates by persistent actor identity before the draw. Changing input order or seat labels cannot change the outcome. Record the draw for replay. Rejecting or retrying a submission never advances the random stream.

## Land, movement and settlement

**S1.1 implementation** — Each turn offers a single destination or founding order. The engine picks a legal path through known land. Woods and ridges cost two, plains one. The expedition observes the final position at the next planning turn. A route crossing a rival route uses a single seeded draw for passage. Blocked travellers stay put and pay their ration. Only observed terrain contributes to estimates. The standing rival in browser play permits a first encounter. Simultaneous claims use the two-nation engine in tests. Roads, deposits and surveys remain future work.

**Generation** — The seed and retry number determine a coastal landscape with a fertile belt. Both starts must feed four immediately on connected terrain with accessible woodland. A path to sight of the rival must exist before spending the final travel ration. Record retry reasons internally. The 128-attempt cap fails explicitly. Keep rejection details outside player reports.

- Prototype a 24 × 16 square grid with four adjacent directions and no wrapping. Generate connected land, river valleys, wooded hills, coasts and regions with partly concealed ore. Keep a small authored fixture for each edge case.
- A traveller can cross two clear tiles or one rough tile per turn. Water and peaks block early movement. Roads reduce rough movement cost to one. See within two steps of a friendly town or field unit. Retain dated observations beyond sight.
- A settler can found on clear habitable land at least three steps from another town. Pay one food per expedition per travelling or founding turn. With no ration, permit founding on a lawful site. If stranded elsewhere, allow a step towards the nearest known legal site and record a missed ration. Transfer remaining cargo and people into the new town. Encourage early founding by showing its opportunity cost.
- A town works its own tile and adjacent land. Base farming is possible on any habitable town tile. Each farming plot or woodland supports one job. No tile contributes twice. Resolve contested sites before consuming founders. A losing expedition keeps its cargo after travel rations. Mark ownership separately from visibility.
- Generate only starts with a reachable settlement and enough local food potential to sustain the first population. Record rejected seeds. Test for choice of expansion, trade or local substitution when metal is scarce.
- Meeting a foreign unit or seeing a foreign town establishes contact. Surveys take one turn and two treasury coins on a visible hill within town reach. Report a deposit or an explicit negative result on closure. A deposit still requires a mine.

## People, goods and public finance

Use whole people, goods, labour assignments, coins and research points. Town inventories hold food, timber, ore and tools. Completed buildings and standing equipment are assets. Track them separately from usable stock.

One resident supplies one job and requires one food per turn. Each idle job is explicit. New residents work next turn. A town can employ up to two farmers, one woodcutter and one researcher initially, plus one builder on a project and one trader on an active route. Under automatic control, assign available farmers to meet projected town meals, then fill jobs in order using the selected preset. The table describes the intended priorities once trade and multi-turn projects exist. Ties use plot yield then tile ID. Recalculate when circumstances change. Skip unavailable jobs, retain unused residents as idle and never allocate a person twice.

| Focus | Remaining job priority |
| --- | --- |
| Growth, default | Extra farmer, active builder, woodcutter, researcher, miner, smith, trader |
| Construction | Builder, woodcutter, smith, miner, extra farmer, researcher, trader |
| Commerce | Trader, smith, miner, extra farmer, woodcutter, builder, researcher |
| Research | Researcher, builder, extra farmer, woodcutter, miner, smith, trader |

| Job | Base production per worker per turn | Condition |
| --- | --- | --- |
| Farmer | 2 food, or 3 on fertile land | Cultivable plot within reach |
| Woodcutter | 2 timber | Accessible woodland |
| Miner | 2 ore | Surveyed and developed deposit |
| Smith | 1 tool | Workshop and 1 opening ore |
| Researcher | 1 insight in the selected field | A town |
| Builder | 1 work towards the active project | Required materials and funds reserved |
| Trader | 1 additional unit of outbound carrying capacity | Active route |

### Town orders in S1.2b

The worker pool is the opening population. Explicit market construction takes one builder for that turn. Automatic allocation then covers meals as far as possible and fills the following roles in order. Each role has the same capacity for manual assignments.

| Priority | Remaining work in this build |
| --- | --- |
| Growth | Extra farmer, woodcutter, researcher, merchant |
| Construction | Woodcutter, extra farmer, researcher, merchant |
| Commerce | Merchant, extra farmer, woodcutter, researcher |
| Research | Researcher, extra farmer, woodcutter, merchant |

Manual orders set exact job counts. Unassigned residents still eat. New assignments must be feasible. After a loss, retain the requested counts but fill farmers, woodcutters, researchers and merchants in that order up to current capacity. Pause unavailable jobs and report gaps. A manual player must release a worker to build if none is idle. An automatic player can switch to manual using the forecast counts.

The **market stall** is a one-turn construction experiment. Each town may build one using two timber and two treasury coins held at the start. The levy cannot finance construction in the same turn. Pay households after collecting the levy. The stall opens next turn. One merchant generates one exchange insight per worked turn while opening domestic funds are positive. This is local study, separate from later international trade and its practical experience. No coins are created.

When a stall has no domestic funds, the player can pay two treasury coins to households once per explicit order. The next turn can staff the stall again. A payment never changes the standing levy. The preview and chronicle show the actual cash movements. The current funding rule is a temporary test of liquidity until public projects and trade exist.

**Implemented in S1.2a** — The reserve defaults to one turn of meals for the population after growth. For example, four residents need nine food after eating to grow safely. Four go towards growth and five remain. A player can permit growth without retaining a reserve. The choice persists until changed and applies when ending the turn. Previewing a policy does not commit it. The reserve never prevents people eating. Housing starts at six.

After meals, two consecutive fully fed turns and at least four unreserved food allow spending four food for one new resident, up to the housing cap of six. Suppress growth when the reserve target would be breached. Reset the fed counter after growth or any shortage. Two consecutive shortage turns cost one resident down to a minimum of one, then reset the shortage counter. Any fully fed turn clears that counter. Log unmet meals separately. Recruitment and settlement transfer people between categories. Births, deaths and reported casualties are the only changes to the total population.

**Physical audit** — Closing stock equals opening stock plus production, arrivals and transfers in, less meals, workshop inputs, dispatches, project inputs, transfers out and recorded losses. Reserved goods remain locked within stock until actually consumed. Keep goods in transit in the world total.

**Financial experiment** — Separate the treasury from the pooled domestic balance. Use a common coin, no loans and no automatic conversion of output to cash. Domestic payments between residents cancel within the pool. The prototype tax is a fixed levy of 0, 1 or 2 coins per productive town per turn, limited by the domestic balance. A productive town has at least one producing job. Collect after trade, in stable town order. Public works and surveys transfer treasury payments back into the domestic pool. This is a closed starting model. Test for liquidity traps before adding income, debt or credit.

Default to a one-coin levy, growth priority, a one-turn food reserve, no exports without agreement and cultivation as the first research goal. Test fixtures may override them. Starting field progress is zero except for the outlook bonus.

### Projects

One active project per town. Reserve its full cost once on acceptance. On completion consume the materials, settle the payment and activate next turn. Cancellation releases reserved goods and funds and discards accrued work. On capture cancel the queue, return funds to the old treasury and leave materials in the captured town. No refund for completed assets.

| Project | Coins | Goods | Work | Result |
| --- | ---: | --- | ---: | --- |
| Road link | 2 | 2 timber | 2 | Improve one adjacent land connection |
| Granary | 2 | 3 timber | 2 | Raise capacity for residents by two through better storage |
| Mine | 3 | 3 timber | 3 | Enable one miner at a surveyed deposit |
| Workshop | 3 | 4 timber | 3 | Enable one smith |
| Expedition | 2 | 2 timber, 4 food | 2 | Transfer two residents and four packed food to a new expedition |
| Formation | 2 | 1 tool | 2 | Transfer one resident into a field formation |

For expeditions, transfer packed food rather than consuming it as materials. Reserve people for departure at completion only. Pause if the town would lose its last resident. Expeditions and deployed personnel cannot also work at home.

## Trade, diplomacy and supply

Contact allows a peace offer or a standing bilateral offer specifying good, quantity, unit price, buyer and seller. Use whole positive prices. Both sides must accept the exact terms. A new offer becomes visible next turn. An accepted offer can start on the accepting turn. Termination takes effect before dispatch. War suspends trade between belligerents and closes routes through hostile territory. Warn before confirming a declaration.

Use one active outbound contract per town at first. A shipment links named towns. Domestic transfers between different towns are deferred in this first ruleset. A land route connects two towns through permitted territory. Base capacity is two goods per turn, plus two for a fully improved path and one per assigned trader. Routes longer than six steps require an improved path. No connection means no delivery. Display capacity, delivered price, next arrival and the observed reason for any failure.

Export only stock above domestic commitments and the selected reserve. Default to one turn of meals. Divide scarce buyer funds across simultaneous eligible contracts in proportion to their full payable amounts, rounding down to whole shipments. Distribute affordable leftovers by largest unpaid fractional share with the seeded tie rule. Respect the original requested quantity. Never spend proceeds from sales in the same phase. Unfilled units expire for this turn.

**Worked trade** — A seller has seven food after meals and protects three. The buyer has seven coins, the agreed quantity is four, unit price is two and route capacity is two. Ship the minimum of 4 available, 3 affordable, 4 requested and 2 transportable. Seller closes with five food and receives four domestic coins. Buyer retains three coins and receives two food for next turn. Neither treasury gains export revenue directly. This example assumes zero levy.

## Research and adoption

Start with four fields. Cultivation unlocks irrigation, exchange unlocks improved trade organisation, craft unlocks efficient workshops and survey methods improve prospecting. An outlook contributes one opening insight to the corresponding field in the order agricultural, commercial, engineering and scholarly. Research goals cost six insight each. A matching action can add at most one practical insight per nation per turn in its field.

| Field | Evidence of practical activity | First deployment experiment |
| --- | --- | --- |
| Cultivation | Feed a town entirely from its harvest | Spend 2 timber and 1 tool on irrigation for one extra food per farming town per turn |
| Exchange | Complete a cross-border shipment | Assign a trader to increase outbound capacity by one additional good |
| Craft | Produce a tool | Install 2 timber in a workshop for a second smith job |
| Survey methods | Complete a previously untried survey | Reveal whether one adjacent hill warrants a survey |

Research gives knowledge. The benefits require the listed local conditions or a deployment order. Apply costs once and benefits from the next turn. Repeated deployments on the same asset do not stack. Record experience gained through production separately from funded research. Avoid rewarding repeated zero-value transactions.

## Military action

A formation holds one person and one equipped tool. Consume one food per turn from a connected friendly town within three land steps, extended to six via roads. Assign scarce supply by declared formation priority, then seeded ties. A force without supply holds at reduced strength and cannot initiate an attack. Soldiers do not produce civilian output.

Prototype one formation per tile. Unescorted expeditions retreat under the same rule as a defeated unit if attacked. Two friendly moves into an empty tile use the tie rule. Opposing forces attempting to enter the same empty tile both halt. Resolve attacks on opening occupants before ordinary movement. An attacked defender holds. For multiple attacks select one attacker by the tie rule and hold the rest. Each formation fights at most once. Reciprocal attacks form one engagement.

Compare supplied strength 3 or unsupplied strength 1, plus 1 for a defender in rough terrain or a town. One supplied friendly formation adjacent to the target can commit a support order for +2 to a named attack. It spends its move, cannot initiate another attack and provides no support if directly attacked. Extra supporters give no further bonus. In a reciprocal engagement neither receives a defender bonus. A tie leaves both in place. A defeated unit retreats to an empty friendly neighbour or is removed with recorded personnel and equipment losses. Reserve retreat destinations before movement. A victorious attacker takes the contested tile. Resolve retreats before occupation, excluding claimed tiles, attack origins and other occupied destinations. Undefended hostile towns transfer when occupied. Test stalemates and defence bias before adding more detail.

## Ending the match

Campaigns have no mandatory turn cap. Offer optional victory objectives and allow play after a scored result where a player survives. A nation is eliminated when it has neither towns nor expeditions. Remove remaining formations as recorded losses. End early if only one survives or the human concedes. With no survivors record a draw.

In automated benchmarks only, score the last eight turns at turn 40 for surviving nations. This checkpoint neither terminates normal play nor changes the next turn. Each turn awards one point for owning at least one town and meeting all household food needs across the nation, one for a completed international delivery as buyer or seller, and one for operating at least one deployed technology. Award each category at most once per nation per turn. Ties share the result. Show the running breakdown and the final history.

This proposed benchmark score tests prosperity, exchange and adoption. Audit token shipments, early score saturation, forced trade, passive play and deliberate elimination of trading partners. Compare an alternative with separate sustained prosperity and adoption objectives before treating the score as a final victory rule.
