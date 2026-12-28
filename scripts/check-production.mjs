import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../server/src/app.js';

// Run after `npm run build`. This verifies static serving without a database.
const app = createApp({ production: true, limitRequests: false });
const response = await request(app).get('/').expect(200).expect('Content-Type', /html/);
assert.match(response.text, /QueueDesk/);
const script = response.text.match(/src="([^"]+\.js)"/)[1];
await request(app)
  .get(script)
  .expect(200)
  .expect('Content-Type', /javascript/);
await request(app).get('/workspace/tickets').expect(200).expect('Content-Type', /html/);
await request(app).get('/api/health').expect(503);
await request(app).get('/api/missing').expect(404).expect('Content-Type', /json/);
console.log('Production serving verified: HTML, JavaScript, SPA route, health, and API errors.');
