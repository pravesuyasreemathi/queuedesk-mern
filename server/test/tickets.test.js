import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Ticket, Counter, initializeDatabase } from '../src/models/Ticket.js';

const app = createApp({ limitRequests: false });
const valid = {
  title: 'Dashboard does not load',
  description: 'The dashboard keeps loading after signing in.',
  requester: 'Alex Morgan',
  email: 'alex@example.com',
};
let mongo;

before(
  async () => {
    mongo = await MongoMemoryServer.create({
      binary: { downloadDir: path.resolve('.local/mongodb-binaries') },
    });
    await mongoose.connect(mongo.getUri());
    await initializeDatabase();
  },
  { timeout: 600_000 },
);
beforeEach(async () => {
  await Ticket.deleteMany({});
  await Counter.updateOne({ _id: 'tickets' }, { $set: { value: 1000 } });
});
after(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

async function create(overrides = {}) {
  const response = await request(app)
    .post('/api/tickets')
    .send({ ...valid, ...overrides })
    .expect(201);
  return response.body.data;
}

test('health reports an active MongoDB connection', async () => {
  const response = await request(app).get('/api/health').expect(200);
  assert.deepEqual(response.body, { status: 'ok', database: 'connected' });
});

test('create applies defaults, normalizes data, persists, and records activity', async () => {
  const data = await create({ title: '  Dashboard does not load  ', email: 'ALEX@example.com' });
  assert.equal(data.number, 1001);
  assert.equal(data.title, valid.title);
  assert.equal(data.email, 'alex@example.com');
  assert.equal(data.status, 'open');
  assert.equal(data.priority, 'medium');
  assert.equal(data.assignee, '');
  assert.equal(data.activity[0].message, 'Ticket created');
  assert.equal((await Ticket.findById(data._id)).title, valid.title);
  const response = await request(app).get(`/api/tickets/${data._id}`).expect(200);
  assert.equal(response.body.data.number, 1001);
});

test('rejects incomplete input and returns field details without a database write', async () => {
  const response = await request(app)
    .post('/api/tickets')
    .send({ title: 'x', email: 'invalid' })
    .expect(400);
  assert.ok(response.body.error.details.some((item) => item.field === 'email'));
  assert.ok(response.body.error.details.some((item) => item.field === 'description'));
  assert.equal(await Ticket.countDocuments(), 0);
});

test('rejects invalid enums, whitespace-only input, excess lengths, and unknown fields', async () => {
  for (const fields of [
    { priority: 'critical' },
    { status: 'closed' },
    { category: 'Other' },
    { title: '   ' },
    { title: 'x'.repeat(121) },
    { requester: 'x'.repeat(81) },
    { description: 'x'.repeat(5001) },
    { number: 999 },
    { $set: { status: 'resolved' } },
  ]) {
    await request(app)
      .post('/api/tickets')
      .send({ ...valid, ...fields })
      .expect(400);
  }
  assert.equal(await Ticket.countDocuments(), 0);
});

test('concurrent creates allocate unique sequential ticket numbers', async () => {
  const tickets = await Promise.all(
    Array.from({ length: 12 }, (_, index) => create({ title: `Concurrent ticket ${index}` })),
  );
  assert.deepEqual(
    tickets.map((item) => item.number).sort((a, b) => a - b),
    Array.from({ length: 12 }, (_, index) => 1001 + index),
  );
});

test('lists tickets with combined filters and accurate pagination', async () => {
  await create({
    title: 'Urgent billing issue',
    status: 'open',
    priority: 'urgent',
    category: 'Billing',
  });
  await create({
    title: 'Other billing issue',
    status: 'open',
    priority: 'urgent',
    category: 'Billing',
  });
  await create({
    title: 'Resolved billing issue',
    status: 'resolved',
    priority: 'urgent',
    category: 'Billing',
  });
  const response = await request(app)
    .get('/api/tickets?status=open&priority=urgent&category=Billing&limit=1&page=2')
    .expect(200);
  assert.equal(response.body.data.length, 1);
  assert.deepEqual(response.body.pagination, { page: 2, limit: 1, total: 2, pages: 2 });
  assert.equal(response.body.data[0].status, 'open');
  assert.equal(response.body.data[0].description, undefined);
  assert.equal(response.body.data[0].activity, undefined);
});

test('searches title, requester, email, assignee, and exact ticket ID case-insensitively', async () => {
  const ticket = await create({ assignee: 'Jamie Chen' });
  for (const search of [
    'DASHBOARD',
    'Alex',
    'alex@example.com',
    'JAMIE',
    `QD-${ticket.number}`,
    `#${ticket.number}`,
  ]) {
    const response = await request(app).get('/api/tickets').query({ search }).expect(200);
    assert.equal(response.body.pagination.total, 1, search);
  }
});

test('treats regex characters in searches as literal text', async () => {
  await create({ title: 'Dashboard [beta] loading issue' });
  const hit = await request(app).get('/api/tickets').query({ search: '[beta]' }).expect(200);
  assert.equal(hit.body.pagination.total, 1);
  const miss = await request(app).get('/api/tickets').query({ search: '.*' }).expect(200);
  assert.equal(miss.body.pagination.total, 0);
});

test('sorts urgency and creation dates in the requested order', async () => {
  const low = await create({ priority: 'low' });
  await Ticket.updateOne(
    { _id: low._id },
    { $set: { createdAt: new Date('2020-01-01') } },
    { timestamps: false },
  );
  await create({ priority: 'urgent' });
  await create({ priority: 'high' });
  const priority = await request(app).get('/api/tickets?sort=priority').expect(200);
  assert.deepEqual(
    priority.body.data.map((item) => item.priority),
    ['urgent', 'high', 'low'],
  );
  const oldest = await request(app).get('/api/tickets?sort=oldest').expect(200);
  assert.equal(oldest.body.data[0]._id, low._id);
});

test('rejects malformed, nested, and unsupported query parameters', async () => {
  for (const query of [
    'page=0',
    'page=1.5',
    'limit=51',
    'status=bad',
    'priority=bad',
    'sort=random',
    'status[$ne]=resolved',
    'unexpected=true',
    'search=' + 'a'.repeat(101),
  ]) {
    await request(app).get(`/api/tickets?${query}`).expect(400);
  }
});

test('updates status, assignee, and title, persisting an event for each change', async () => {
  const ticket = await create();
  const response = await request(app)
    .patch(`/api/tickets/${ticket._id}`)
    .send({ status: 'in_progress', assignee: 'Jamie Chen', title: 'Updated dashboard issue' })
    .expect(200);
  assert.equal(response.body.data.status, 'in_progress');
  assert.equal(response.body.data.assignee, 'Jamie Chen');
  assert.equal(response.body.data.activity.length, 4);
  assert.ok(
    response.body.data.activity.some((item) => item.message === 'Status changed to In progress'),
  );
  assert.equal((await Ticket.findById(ticket._id)).title, 'Updated dashboard issue');
});

test('no-op updates do not create duplicate events; invalid patches leave data unchanged', async () => {
  const ticket = await create();
  const response = await request(app)
    .patch(`/api/tickets/${ticket._id}`)
    .send({ status: 'open' })
    .expect(200);
  assert.equal(response.body.data.activity.length, 1);
  for (const body of [
    {},
    { number: 99 },
    { status: 'bad' },
    { title: '' },
    { $set: { priority: 'urgent' } },
  ]) {
    await request(app).patch(`/api/tickets/${ticket._id}`).send(body).expect(400);
  }
  assert.equal((await Ticket.findById(ticket._id)).status, 'open');
});

test('adds a trimmed internal note and rejects empty or overlong notes', async () => {
  const ticket = await create();
  const response = await request(app)
    .post(`/api/tickets/${ticket._id}/notes`)
    .send({ message: '  Investigating the issue.  ' })
    .expect(201);
  assert.equal(response.body.data.activity.at(-1).message, 'Investigating the issue.');
  assert.equal(response.body.data.activity.at(-1).kind, 'note');
  for (const message of ['', '  ', 'x'.repeat(2001)])
    await request(app).post(`/api/tickets/${ticket._id}/notes`).send({ message }).expect(400);
  assert.equal((await Ticket.findById(ticket._id)).activity.length, 2);
});

test('statistics reflect transitions and only count unresolved urgent tickets', async () => {
  const ticket = await create({ priority: 'urgent' });
  await create({ status: 'in_progress' });
  await create({ status: 'resolved', priority: 'urgent' });
  const before = await request(app).get('/api/tickets/stats').expect(200);
  assert.deepEqual(before.body.data, { total: 3, open: 1, inProgress: 1, resolved: 1, urgent: 1 });
  await request(app).patch(`/api/tickets/${ticket._id}`).send({ status: 'resolved' }).expect(200);
  const after = await request(app).get('/api/tickets/stats').expect(200);
  assert.equal(after.body.data.resolved, 2);
  assert.equal(after.body.data.urgent, 0);
});

test('a stale document save cannot overwrite a note added concurrently', async () => {
  const created = await create();
  const stale = await Ticket.findById(created._id);
  await request(app)
    .post(`/api/tickets/${created._id}/notes`)
    .send({ message: 'A note from another request.' })
    .expect(201);
  stale.status = 'resolved';
  stale.activity.push({ message: 'Status changed to Resolved' });
  await assert.rejects(stale.save(), { name: 'VersionError' });
  const persisted = await Ticket.findById(created._id);
  assert.equal(persisted.status, 'open');
  assert.equal(persisted.activity.at(-1).message, 'A note from another request.');
});

test('returns a useful empty list, pagination, and zero statistics', async () => {
  const list = await request(app).get('/api/tickets').expect(200);
  assert.deepEqual(list.body.data, []);
  assert.equal(list.body.pagination.pages, 0);
  const stats = await request(app).get('/api/tickets/stats').expect(200);
  assert.deepEqual(stats.body.data, { total: 0, open: 0, inProgress: 0, resolved: 0, urgent: 0 });
});

test('deletes a ticket and its activity and subsequently returns 404', async () => {
  const ticket = await create();
  await request(app).delete(`/api/tickets/${ticket._id}`).expect(204);
  await request(app).get(`/api/tickets/${ticket._id}`).expect(404);
  assert.equal(await Ticket.countDocuments(), 0);
});

test('returns consistent 404 errors for invalid and absent IDs across endpoints', async () => {
  for (const id of ['bad-id', new mongoose.Types.ObjectId().toString()]) {
    for (const method of ['get', 'patch', 'delete']) {
      const operation = request(app)[method](`/api/tickets/${id}`);
      const response = await operation
        .send(method === 'patch' ? { status: 'open' } : undefined)
        .expect(404);
      assert.equal(response.body.error.message, 'Ticket not found.');
    }
    await request(app).post(`/api/tickets/${id}/notes`).send({ message: 'A note' }).expect(404);
  }
});

test('rejects malformed JSON, oversized payloads, and unknown API routes', async () => {
  const malformed = await request(app)
    .post('/api/tickets')
    .set('Content-Type', 'application/json')
    .send('{broken')
    .expect(400);
  assert.equal(malformed.body.error.message, 'Request body must contain valid JSON.');
  await request(app)
    .post('/api/tickets')
    .send({ ...valid, description: 'x'.repeat(40000) })
    .expect(413);
  await request(app).get('/api/missing').expect(404);
});

test('rate limiting returns a structured error', async () => {
  const limited = createApp();
  for (let count = 0; count < 120; count++) await request(limited).get('/api/health').expect(200);
  const response = await request(limited).get('/api/health').expect(429);
  assert.match(response.body.error.message, /Too many requests/);
});
