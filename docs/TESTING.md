# Verification record

Validated locally on 28 December 2026 using Windows, Node.js 22.22.0, a real MongoDB 7.0.24 process, and Playwright Chromium. No external MongoDB account was needed. Test databases were temporary and separate from the persistent demo.

| Check                        | Result                                                                                 |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| ESLint                       | Passed                                                                                 |
| Prettier                     | Passed                                                                                 |
| API and database integration | 20 tests passed                                                                        |
| Browser workflows            | 4 tests passed                                                                         |
| Vite production build        | Passed                                                                                 |
| npm dependency audit         | 0 reported advisories across runtime and development dependencies at verification time |

Production serving also passed checks for HTML, JavaScript assets, SPA routing, disconnected health, and API 404 responses. Restarting the persistent demo retained the existing seeded tickets.

## Browser scenarios verified

1. Create a ticket, assign an owner, change status, add a note, edit, resolve, search, reload, cancel deletion, confirm deletion, and verify it is gone.
2. Paginate through seeded tickets, apply and reset filters, search to an empty state, and navigate between the overview and queue.
3. Use the phone layout, check for page overflow, open navigation, check required fields, and close a dialog with Escape.
4. Simulate an API failure, display a readable error, retry, and recover.

## Issues found and corrected

- Added explicit accessible names to form selects after browser tests could not reliably identify them.
- Contained a positioned hidden table label that caused the document to overflow on phones.
- Hid closed mobile navigation from focus and the accessibility tree.
- Split the main screen into queue, sidebar, statistics, and guide components to reduce the size of the application shell.
- Updated Mongoose and local MongoDB testing tooling after dependency checks found advisories in the older driver.
- Centralized the local MongoDB binary cache and allowed a longer first-run download timeout. The first Windows download may take several minutes; subsequent runs reuse the cache.
- Verified with a regression test that a stale document save cannot remove a concurrently added internal note.
- Fixed a pagination race exposed by Ubuntu CI: the initial empty search debounce could reset a quick Next page click. The debounce now runs only when the search text actually changes; the pagination browser scenario covers the behavior.

## Reproduce

```bash
npm ci
npm run format:check
npm run check
npm run test:production
npx playwright install chromium
npm run test:e2e
```

Stop the demo before running browser tests so ports 4000 and 5173 are free. An existing compatible MongoDB binary can be supplied through the standard `MONGOMS_SYSTEM_BINARY` environment variable to avoid a download.

Docker Compose and hosted deployment are documented setup options; they were not exercised in this local environment. GitHub Actions repeats the main checks on Ubuntu; its live result is shown in the repository Actions tab. Actual Code0 use remains pending and is tracked separately in [the AI experience log](CODE0-EXPERIENCE.md).
