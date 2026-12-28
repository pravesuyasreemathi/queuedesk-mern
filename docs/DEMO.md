# Two-minute demonstration

1. Run `npm ci` and `npm run demo`. Open <http://127.0.0.1:5173>.
2. Show the queue, counts, categories, assignees, and priorities. Explain that the seeded information is fictional and stored in real MongoDB.
3. Create a ticket with a clear subject, description, requester, and priority. Assign it to a team member.
4. Change status to In progress. Add an internal note. Show the activity trail.
5. Edit the subject or assignee. Resolve the ticket. Close the dialog and refresh the browser to demonstrate persistence.
6. Search by the ticket number or assignee. Combine a status tab with a priority/category filter. Clear filters and move to the next page.
7. Open Overview and click a status to return to the relevant queue.
8. Narrow the browser or use a phone viewport to show navigation and responsive forms.
9. Delete the test ticket after showing the explicit confirmation.
10. Run `npm run check` and `npm run test:e2e`. Explain one validation decision, the atomic ticket counter, and an intentional limitation.

Screenshots are in `docs/screenshots/`. To regenerate with the demo running: install Chromium with `npx playwright install chromium`, then run `npm run screenshots`.

Before submitting, complete actual Code0 activities using [the prompts and evidence template](CODE0-EXPERIENCE.md). ChatGPT assistance should be attributed separately.
