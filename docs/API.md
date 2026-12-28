# API reference

Base path: `/api`. JSON request bodies use `Content-Type: application/json`.

| Method | Path                 | Result                                       |
| ------ | -------------------- | -------------------------------------------- |
| GET    | `/health`            | 200 when MongoDB is connected, otherwise 503 |
| GET    | `/tickets`           | 200 with items and pagination                |
| GET    | `/tickets/stats`     | 200 with workspace counts                    |
| POST   | `/tickets`           | 201 with the created ticket                  |
| GET    | `/tickets/:id`       | 200 with full ticket and activity            |
| PATCH  | `/tickets/:id`       | 200 with the updated ticket                  |
| POST   | `/tickets/:id/notes` | 201 with the ticket and new note             |
| DELETE | `/tickets/:id`       | 204 without a body                           |

## Create a ticket

```json
{
  "title": "Dashboard does not load",
  "description": "The dashboard keeps loading after signing in.",
  "requester": "Alex Morgan",
  "email": "alex@example.com",
  "assignee": "Jamie Chen",
  "category": "Technical",
  "priority": "high",
  "status": "open"
}
```

Required: `title` (3–120 characters), `description` (10–5000), `requester` (2–80), and valid `email` (at most 254). `assignee` is optional (up to 80 characters; default empty). All free-text fields except email are trimmed. Email is lowercased. Unknown fields are rejected.

Allowed statuses: `open`, `in_progress`, `resolved` (default `open`). Priorities: `low`, `medium`, `high`, `urgent` (default `medium`). Categories: `General`, `Technical`, `Billing`, `Feature request` (default `General`).

PATCH accepts a nonempty subset of the same editable fields. Ticket number, timestamps, and activity cannot be overwritten through PATCH. Notes accept `{ "message": "Investigating the issue." }` (1–2000 characters after trimming).

## Query the queue

Example: `/tickets?status=open&priority=high&search=dashboard&sort=newest&page=1&limit=8`

| Parameter  | Accepted values                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `search`   | Up to 100 characters; literal, case-insensitive search of title, requester, email, assignee, or exact ticket number (`1012`, `QD-1012`, `#1012`) |
| `status`   | One allowed status                                                                                                                               |
| `priority` | One allowed priority                                                                                                                             |
| `category` | One allowed category                                                                                                                             |
| `sort`     | `newest` (default), `oldest`, `priority` (urgent first)                                                                                          |
| `page`     | Integer 1–10000, default 1                                                                                                                       |
| `limit`    | Integer 1–50, default 10                                                                                                                         |

Successful list response:

```json
{
  "data": [],
  "pagination": { "page": 1, "limit": 8, "total": 0, "pages": 0 }
}
```

Detail and mutation responses use `{ "data": { ... } }`. Statistics use `{ "data": { "total": 12, "open": 5, "inProgress": 3, "resolved": 4, "urgent": 1 } }`. Statistics are for the whole workspace and are not affected by queue filters.

## Errors

```json
{
  "error": {
    "message": "Please check the submitted fields.",
    "details": [{ "field": "title", "message": "Use at least 3 characters" }]
  }
}
```

400: invalid input or JSON. 404: invalid/absent ticket ID or unknown route. 409: concurrent document update. 413: body over 32 KB. 429: more than 120 API requests per minute per IP. 500: unexpected server failure. Field details are included for Zod validation errors.
