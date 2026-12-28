# QueryCraft

**A hands-on SQL learning studio for vocational training.** Learners solve retail analytics missions in a real SQLite workspace and receive immediate result-based feedback. Instructors can review progress and recent checks on the same device.

![QueryCraft learning lab](media/workspace.png)

## Run locally

Requirements are Node.js 22.18 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No account, API key or backend is required.

```sh
npm test
npm run build
```

For browser verification, start the development server, then run:

```sh
npx playwright install chromium
npm run test:browser
```

Set `CHROME_PATH` to use an existing Chromium executable and `APP_URL` to test another local URL.

## What works

- Three guided missions covering filtering, aggregation and joins
- Real SQLite queries in an isolated browser worker with an eight-second timeout
- Contextual hints, result validation and sequential mission unlocking
- Local progress and recent checks in the instructor view
- Responsive layout and keyboard-accessible controls

Progress is stored in the browser on the current device. The MVP does not provide accounts, cross-device classroom reporting or billing.

## Business model

The proposed customer is a vocational training provider. A free starter path can demonstrate value. A future paid per-cohort subscription would add instructor accounts, shared reporting and expanded curricula. Pricing and demand remain to be validated with training providers.

## Submission materials

- [Pitch deck](media/querycraft-pitch.pdf)
- [Project description](SUBMISSION.md)
- [Demo video](media/querycraft-demo.mp4)

## Credits

SQLite is public domain. [sql.js](https://github.com/sql-js/sql.js) is MIT licensed. Its license and notices are distributed with the installed package. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for dependency attribution.

## Demo production

With the development server running, `node scripts/record-demo.mjs` records the walkthrough. `python3 scripts/render-demo.py` adds title cards and captions using Pillow and FFmpeg. `node scripts/export-deck.mjs` exports the pitch deck using Playwright.
