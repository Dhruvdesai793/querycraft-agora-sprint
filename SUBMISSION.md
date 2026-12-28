# QueryCraft

## Tagline

Real SQL practice for vocational learners.

## Project description

QueryCraft turns a retail dataset into three guided analytics missions. Learners write and run SQL in their browser, inspect results, reveal a hint and check their answer. Completing a mission unlocks the next skill. An instructor view summarizes the checks and completed skills saved on the current device.

## Problem

Beginning SQL learners need a way to practice realistic queries and understand mistakes. Training providers also need a quick view of the skills learners have practiced.

## How it works

React and TypeScript power the workspace. sql.js runs SQLite in a Web Worker. Each query uses a fresh fictional retail database, and a timeout limits expensive queries. Results are compared with the mission's expected rows. Progress is stored locally.

## Business model

Start with a free path for individual learners. Test a per-cohort subscription with vocational training providers for shared instructor reporting and additional curricula. The pricing and demand are hypotheses.

## What we learned

A real query engine makes the practice loop measurable and reproducible. Local storage keeps the prototype easy to run, while shared classroom reporting will require authentication and a backend.

## Demo

The walkthrough shows the mission, schema, hint, failed check, successful query, next mission and instructor overview.

## Credits

The project uses sql.js under the MIT license and SQLite in the public domain. See THIRD_PARTY_NOTICES.md.
