# A World Unwritten

A turn based strategy game about how nations acquire strengths, become dependent on them and learn to change course.

You settle beside a river. The farms support a second town and grain exports pay for imported metal. A neighbour offers a cheaper route through its territory. Do you spend the proceeds on workshops, survey the hills for a domestic supply, or keep a reserve in case relations sour? The choice should change what you see, what you can build and what your neighbours want from you.

**Status** — Design and planning. No playable build yet. This repository is public documentation for an original game. The eventual online games are by invitation.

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

**First milestone** — Resolve a founding order on a tiny fixed world, show the result in a browser and reproduce that turn without the interface. The full first release includes generated maps, opponents, diplomacy, trade, combat, research, a principal advisor and offline saves. See [the plan](docs/PLAN.md) for the steps in between.

All proposed numbers are starting points for experiments. No balance, performance or enjoyment claim has yet been demonstrated.
