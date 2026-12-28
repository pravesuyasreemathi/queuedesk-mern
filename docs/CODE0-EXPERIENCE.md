# Code0 development experience

**Status: pending actual Code0 sessions.** The application was built with ChatGPT/Codex assistance. The installed `frigga.code0` extension was detected, but no Code0 chat was operated by this development session. Installing the extension, using ChatGPT, and preparing prompts do not count as using Code0.

The assessment explicitly requires Code0. Complete 3–5 real activities in the extension and replace each pending entry below with the actual response, your verification, and the final outcome. Do not submit the planned activities as completed work.

## 1. Understand the application and request lifecycle

**Prompt to run in Code0:**

> Explain how a new ticket moves from `client/src/components/TicketForm.jsx` through `client/src/lib/api.js`, `server/src/routes/tickets.js`, validation, and the Mongoose model. Identify the source of truth for ticket numbering, defaults, and activity events. Point out any coupling or error cases I should understand.

- How Code0 helped: **Pending — enter the actual findings.**
- Independent verification: trace the POST request in browser DevTools, inspect the MongoDB document, and run the create/concurrency integration tests in `server/test/tickets.test.js`.
- Final outcome: **Pending — record the checked result and any changes.**

## 2. Review the React form and dialog behavior

**Prompt to run in Code0:**

> Review `TicketForm.jsx`, `TicketDetail.jsx`, and `Modal.jsx` for keyboard access, focus behavior, duplicate submissions, server validation messages, and closing a dialog during a save. Suggest a concrete improvement if you find a problem. Explain why the change is needed.

- How Code0 helped: **Pending.**
- Independent verification: use Tab, Shift+Tab, and Escape; submit incomplete and invalid input; throttle a request; run the browser lifecycle and mobile tests.
- Final outcome: **Pending.**

## 3. Review API validation and MongoDB updates

**Prompt to run in Code0:**

> Review `server/src/validation.js`, `models/Ticket.js`, and `routes/tickets.js`. Check unsupported input, search escaping, pagination bounds, atomic counters, concurrent ticket updates, and activity consistency. Propose a focused fix or a test for an actual gap.

- How Code0 helped: **Pending.**
- Independent verification: run `npm test`; inspect the relevant database state; reproduce any reported issue before changing code, and rerun the affected checks afterward.
- Final outcome: **Pending.**

## 4. Review tests and debug a real edge case

**Prompt to run in Code0:**

> Compare the README workflows with `server/test/tickets.test.js` and `e2e/workflows.spec.js`. Identify a meaningful untested behavior or a fragile test. Help me reproduce and fix one issue, or explain with evidence why the proposed behavior is already covered.

- How Code0 helped: **Pending.**
- Independent verification: reproduce the case manually, inspect the response and MongoDB result, and run `npm run check` and `npm run test:e2e`.
- Final outcome: **Pending.**

For each completed activity, retain a dated session excerpt or screenshot as evidence. Keep private keys and account information out of the public repository.

## AI assistance actually used

ChatGPT/Codex assisted with planning the ticket workflow, implementing the React components and Express API, connecting MongoDB, writing integration/browser tests, debugging, and documentation. Automated checks verify behavior; they do not establish that the candidate independently understands the implementation. The candidate should run the app, read the code, reproduce the workflows, and be ready to explain the design choices.
