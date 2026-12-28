# QueryCraft design

## Intent

QueryCraft teaches entry-level SQL through short retail analytics missions. A learner investigates a realistic shop dataset, runs SQL, receives feedback and advances. An instructor can inspect the same device's recorded attempts and identify skills needing practice. The goal is a compelling, reproducible edtech MVP for vocational training providers.

## Goals and boundaries

- Deliver three complete missions covering filtering, aggregation and joins, with schema, starter query, hints and result-based validation.
- Show progress and recent attempts on an instructor summary using local browser storage.
- Make the demo work without accounts, API keys or a server-side database. Keep learner data on the device.
- Exclude multi-user synchronization, authentication, live AI tutoring and actual billing from the MVP. The summary is a local demonstration, not a classroom management system.
- Use original fictional retail data and lesson text. Avoid claiming verified learning gains or production readiness.

## Approaches

1. A quiz tutor is fast to ship but cannot demonstrate real query execution.
2. A general AI tutor offers flexible conversation but introduces model credentials and variable output.
3. A browser SQL lab executes real queries and provides deterministic feedback. The proposed choice is the SQL lab because it makes both the technical work and learner outcome visible.

## Experience

The home screen opens directly into a focused mission workspace. A dark navigation rail shows the learning path and progress. The main area shows the mission objective, table schema, SQL editor, Run and Check actions, and a results table. A contextual hint explains the next step. Completed missions unlock the next one. A separate instructor view shows completion by skill and recent attempts on this device. Responsive layouts stack panels on narrow screens and all controls support keyboard use.

## Implementation

Use Vite, React and TypeScript with sql.js for in-browser SQLite. Run queries in a Web Worker with a timeout so expensive queries cannot freeze the interface. Each run uses a fresh seeded database. Compare result rows against expected results for the mission, respecting ordering where required and permitting equivalent SQL. Record attempts and completion locally with defensive storage handling. No learner SQL is sent to a server.

Use [sql.js](https://github.com/sql-js/sql.js) for execution. Build original lessons and interface elements, and retain required license notices for dependencies.

## Business and demonstration

Propose a per-cohort subscription for training providers, with a free starter path and paid reporting and curriculum expansion as future features. Pricing is a hypothesis to validate with instructors. Demo a failed query, use a hint, pass the mission and show the updated local instructor summary. Include setup instructions, attribution, a project description, a finished pitch deck and a recorded demo video in the repository for submission. Publishing to Devpost remains outside this design.

## Verification

Test result comparison for correct, incorrect, unordered and duplicate-row outputs. Verify SQL errors and timeouts, progress persistence and reset behavior. Run type checking, tests and the production build, then exercise the primary flow in a browser. Clearly identify local-only reporting and any remaining limitations.

## Builder decisions

The builder may choose layout details, exact fictional datasets and copy, and test tooling already available through the selected stack. Use a restrained navy and warm orange visual palette with clear contrast.
