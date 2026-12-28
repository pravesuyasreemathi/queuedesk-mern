# Architecture and design notes

## Problem and scope

A small team needs one place to capture support requests, assign an owner, keep a history, and see what still needs attention. QueueDesk is a deliberately small shared workspace with a complete ticket lifecycle.

```mermaid
flowchart LR
  User[Browser] --> React[React interface]
  React -->|JSON /api requests| Express[Express routes]
  Express --> Zod[Zod validation]
  Zod --> Mongoose[Mongoose models]
  Mongoose --> MongoDB[(MongoDB)]
  Express -->|JSON data or structured error| React
```

In development Vite proxies `/api` to Express. In production Express serves the compiled React assets and API from one origin. MongoDB must connect before the API starts accepting requests.

## Data model

`Ticket` stores a unique numeric identifier, subject, description, requester name/email, optional assignee, category, priority, status, timestamped activity, and creation/update timestamps. Mongoose enforces the core shape; Zod validates and normalizes API input before a write. Unknown properties are rejected.

Activity is embedded because it belongs to the ticket and should be removed with it. This keeps a ticket change and its event in one document write. A production system with very large histories should paginate activity in a separate collection.

`Counter` allocates identifiers using an atomic `$inc`. Gaps are possible if an insert fails after an increment; uniqueness matters more than gapless numbering. The ticket number has a unique index. A second index supports status/date access. Search escapes regex metacharacters and treats user input as literal text; the current search performs collection scans and is intended for small workspaces.

## Request handling

- Creation: validate → allocate number → insert ticket with initial event → respond 201.
- Update: validate → load document → apply changed fields and activity events → save with optimistic concurrency → respond 200. A competing document update returns 409 rather than silently overwriting a change made after the server read.
- Note: validate → atomic `$push` plus version increment → respond 201. The version increment ensures a concurrently loaded document cannot overwrite the note.
- Deletion: remove the ticket, including its embedded activity → respond 204.
- List: validate query → combine filters and escaped search → sort → facet items and count → respond with pagination.
- Errors: one error middleware returns a consistent JSON envelope. Unexpected exceptions are logged server-side and return a generic message. JSON bodies are limited to 32 KB, and the API has a 120 requests/minute/IP limiter.

Optimistic concurrency protects the server's read-modify-write window. The UI does not send an ETag or version precondition, so an edit based on an old browser view may overwrite a value changed before the server loads the document. Full end-to-end conflict detection is a documented future improvement.

## Frontend state

React state holds the current view, query, pagination, and dialog. Search is debounced. Every list load has an AbortController so a slower previous request cannot replace the current results. Mutations refresh both the queue and the statistics. The API module handles JSON, non-JSON errors, network failures, and empty deletion responses.

The native HTML dialog handles focus containment, initial focus, and Escape. Mutations disable controls and prevent closing mid-save. A synchronous ref guards against duplicate submits before the next React render. Status and priority badges include text and icons in addition to color.

## Tradeoffs

- No authentication: this is a shared local assessment workspace; there are no private user queues or authorization boundaries. Add authentication and authorization before hosting real customer data.
- Assignees are free-text labels rather than user records. This keeps the scope small but permits spelling differences.
- No attachments, inbound email, live multi-user updates, SLA timers, or notifications. Refresh retrieves the latest data.
- Activity is unbounded within MongoDB's document size limit. Very large histories need a separate collection and pagination.
- The rate limiter uses process memory. Multi-instance deployment needs a shared store and an explicit trusted proxy configuration.
- The seed command is for one local developer at a time; it is not a concurrent deployment migration system.
- Fonts are optional Google Fonts resources with system fallbacks; core functionality works without that request.
