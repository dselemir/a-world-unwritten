# Working in this repository

Read [the current milestone](docs/PLAN.md) first. Use the links there to load the relevant rules and checks. This is a design repository at inception. Do not claim an application, test runner or passing suite exists until verified.

## Before a change

1. Identify the milestone and relevant test IDs in [TESTING.md](docs/TESTING.md). Check the working tree and preserve other changes.
2. Write a concrete example with an opening state, orders and an observable result. Turn it into a failing test for a rule change. For interface work specify a player action and expected screen outcome.
3. Resolve small reversible gaps explicitly in the decision log in [PLAN.md](docs/PLAN.md). Flag any change to the project commitments in [POLICIES.md](docs/POLICIES.md) for a design decision.

## While working

- Prefer one owner for a change. Split independent work only when it improves quality. Agree the shared types first. A single integration pass owns the combined result.
- Keep the engine independent of the browser, server, storage and external inference. Use a versioned rule set, integer quantities, stable identifiers and named random streams.
- Drive the browser, bots, advisors and test harness through the same legal orders and permitted observations. Return an explanation with each material outcome.
- Keep scope to the current milestone. Preserve a runnable local game after each playable increment. Use original content and check provenance before adding dependencies or assets.
- Run simulations locally. Keep bulk logs outside version control. Commit a small reproducible failure case and the corresponding regression test.

## Before handing over

Run the relevant tests, integration checks and a direct exercise of the changed player journey. Once tooling exists, keep the exact commands in the README. Record the rule version, seeds, expected and actual outcomes, and unresolved risks. Mark a gate passed only when its evidence exists. Keep the plan current and state the next unblocked action.

Never put credentials, private playtester records, personal usage limits or machine-specific paths in the repository. Do not publish builds, enable paid services, or change repository visibility as part of routine development.
