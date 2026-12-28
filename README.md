# QueueDesk

[![Validate QueueDesk](https://github.com/pravesuyasreemathi/queuedesk-mern/actions/workflows/ci.yml/badge.svg)](https://github.com/pravesuyasreemathi/queuedesk-mern/actions/workflows/ci.yml)

**A calmer queue. A happier team.**

QueueDesk is a small MERN application for teams that need to turn scattered support requests into a clear, actionable queue. Capture a request, assign an owner, keep the context in notes, and follow it from open to resolved.

Built for the Frigga Cloud Software Developer Intern practical assessment.

![QueueDesk ticket workspace](docs/screenshots/ticket-queue.png)

## Features

- Create, view, edit, and delete tickets with validated requester details.
- Track Open → In progress → Resolved, with the ability to reopen a ticket.
- Set priority, category, and an optional assignee.
- Add internal notes and inspect a timestamped activity history.
- Search by subject, requester, email, assignee, or ticket ID.
- Combine status, priority, and category filters; sort and paginate results.
- View workspace counts and a status overview.
- Responsive navigation, keyboard-accessible dialogs, loading/empty/error states, and mutation confirmations.
- Persist data in MongoDB, including the one-command local demo.

## Try it locally

Requirements: **Node.js 22.12+** and npm. A first-run internet connection is needed to install packages and download the local MongoDB binary.

```bash
git clone https://github.com/pravesuyasreemathi/queuedesk-mern.git
cd queuedesk-mern
npm ci
npm run demo
```

Open **http://127.0.0.1:5173**. The demo starts a real MongoDB process, seeds 12 fictional tickets only when the database is empty, and launches React and Express. Data persists in `.local/mongodb` across restarts. Ctrl+C stops the demo. No MongoDB account, Docker, or `.env` is required for this path.

The API runs at http://127.0.0.1:4000/api. Keep ports 4000 and 5173 available. Stop the demo before running browser tests, which use the same ports and a separate temporary database.

## Use your own MongoDB

Use a local MongoDB instance, MongoDB Atlas, or the provided Docker Compose database:

```bash
docker compose up -d
```

Copy `.env.example` to `.env` in the repository root. In PowerShell use `Copy-Item .env.example .env`; in bash use `cp .env.example .env`. Set `MONGODB_URI` to your database connection string, then:

```bash
npm ci
npm run seed
npm run dev
```

`npm run seed` skips databases that already contain tickets. The demo uses its own database and does not use `MONGODB_URI` from `.env`.

| Variable        | Default                                     | Purpose                                                    |
| --------------- | ------------------------------------------- | ---------------------------------------------------------- |
| `MONGODB_URI`   | `mongodb://127.0.0.1:27017/queuedesk`       | Database connection string                                 |
| `PORT`          | `4000`                                      | Express port                                               |
| `HOST`          | `0.0.0.0` (`127.0.0.1` in the example file) | Server bind address                                        |
| `CLIENT_ORIGIN` | `http://localhost:5173`                     | Allowed browser origin for cross-origin API access         |
| `NODE_ENV`      | development                                 | Use `production` to serve the built React app from Express |

The development Vite proxy targets API port 4000. Update `client/vite.config.js` if changing that port. Never commit `.env` or a MongoDB connection string containing credentials.

## Build and run

```bash
npm run build
npm start
```

Set `NODE_ENV=production` in `.env` before starting to serve both the React build and API from **http://localhost:4000**. An accessible MongoDB database is required. To use a hosting platform, set the environment variables in its dashboard, use `npm ci && npm run build` as the build command, and `npm start` as the start command.

This assessment app is a shared workspace without authentication. Keep demos local or use fictional data. Add authentication and authorization before hosting real support information. No hosted demo is claimed; the repository includes screenshots and a [short demo walkthrough](docs/DEMO.md).

## Technology and structure

MongoDB, Mongoose 9, Express 5, React 19, Node.js 22, Vite 7, Zod 4, Lucide icons, ESLint, Prettier, Node's test runner, Supertest, and Playwright. Dependency versions are pinned by `package-lock.json`.

```text
client/src/
  components/       Queue, sidebar, statistics, dialogs, forms, overview
  lib/              API client and formatting helpers
  App.jsx           Workspace state, navigation, and component orchestration
  styles.css        Responsive styles
server/src/
  models/           Ticket schema, counter, indexes
  routes/           Ticket REST API
  validation.js     Strict request and query schemas
  app.js            Express configuration and error handling
  index.js          Database connection and server lifecycle
  seed.js           Safe, non-destructive demo seeding
server/test/        API integration tests using real temporary MongoDB
e2e/                Browser workflow tests
scripts/            Local database launcher and screenshot tooling
docs/               Architecture, API, demonstration, AI usage record
```

React → same-origin `/api` requests → Express → Zod validation → Mongoose → MongoDB. The API connects to MongoDB before accepting requests. Ticket identifiers use an atomic counter; changes and their activity events are saved together in the ticket document. See [architecture and tradeoffs](docs/ARCHITECTURE.md) and the [API reference](docs/API.md).

## Tests and quality checks

```bash
npm run check            # ESLint, API integration tests, production build
npm run format:check     # Consistent source formatting
npx playwright install chromium
npm run test:e2e         # Isolated database + API + frontend + browser tests
```

The 20 API tests cover persisted CRUD, defaults, validation, malformed/oversized requests, atomic numbering under concurrent creation, escaped searches, combined filters, sorting, pagination, activity, notes, concurrent note/update protection, statistics, missing records, and rate limiting. Browser tests exercise the full ticket lifecycle, reload persistence, deletion confirmation, filters, pagination, overview navigation, mobile navigation, form validation, and recovery from a server error. Tests do not touch your configured database or demo data.

GitHub Actions runs formatting, lint, integration tests, the production build, and Chromium workflow tests. A CI configuration is included; inspect the repository Actions tab for results after pushing.

See the [verification record](docs/TESTING.md) for the checked environment, results, fixes, and limits of the local validation.

## Screenshots and demonstration

![Ticket details and activity](docs/screenshots/ticket-detail.png)

![Workspace overview](docs/screenshots/overview.png)

<img src="docs/screenshots/mobile-queue.png" alt="QueueDesk on a phone" width="320" />

With the demo running, `npm run screenshots` regenerates these images. Follow the [two-minute demo script](docs/DEMO.md) for a short recording or interview walkthrough.

## AI development experience

ChatGPT/Codex assisted with four areas:

1. **Planning and architecture:** scoped the shared support queue and separated UI, API, validation, and persistence. Verification: trace the documented user workflows against the implementation.
2. **Component development:** implemented forms, dialogs, queue filtering, and responsive layouts. Verification: browser workflow tests, keyboard/mobile checks, and screenshots.
3. **API and database integration:** implemented strict schemas, Mongoose persistence, counters, and activity history. Verification: integration tests exercise real MongoDB writes and reads, including concurrent creation.
4. **Debugging and testing:** created API/browser suites, corrected issues found while running them, and checked the production build. Verification: rerun the documented commands and inspect the actual results.

**Code0 requirement remains pending.** The extension is installed, but this session did not operate its chat. ChatGPT usage is not being represented as Code0 usage. [The Code0 experience document](docs/CODE0-EXPERIENCE.md) provides four specific review prompts, independent checks, and an evidence template. Complete 3–5 real Code0 activities and replace the pending entries before submitting this as meeting the full assessment requirements.

The candidate should review the code and be ready to explain it independently. Automated tests demonstrate behavior; they do not substitute for personal understanding.

## Known limitations

- One shared workspace; no sign-in, roles, or private tickets.
- Assignees are free text. No attachments, inbound email, or notifications.
- Refresh-based updates; no real-time collaboration or offline editing.
- No client version preconditions: server-side optimistic concurrency protects overlapping writes, but an old browser view can overwrite a value changed before the server reads it.
- Embedded activity and regex search are appropriate for small datasets; larger deployments need paginated activity and dedicated search/index design.
- API rate limiting uses process memory; multi-instance deployment needs a shared store.
- The local demo needs a compatible MongoDB binary and an internet connection on first use. You can use an existing MongoDB instance if downloads are restricted.

See [design notes](docs/ARCHITECTURE.md) for the reasoning behind these choices.
