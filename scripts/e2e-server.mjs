import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { seedIfEmpty } from '../server/src/seed.js';

// Browser tests never touch the demo or configured production database.
const mongo = await MongoMemoryServer.create({
  binary: { downloadDir: path.resolve('.local/mongodb-binaries') },
});
await mongoose.connect(mongo.getUri());
await seedIfEmpty();
await mongoose.disconnect();
const env = {
  ...process.env,
  MONGODB_URI: mongo.getUri(),
  NODE_ENV: 'test',
  HOST: '127.0.0.1',
  PORT: '4000',
  CLIENT_ORIGIN: 'http://127.0.0.1:5173',
};
const children = [
  spawn(process.execPath, ['server/src/index.js'], { env, stdio: 'inherit', windowsHide: true }),
  spawn(
    process.execPath,
    [
      'node_modules/vite/bin/vite.js',
      '--host',
      '127.0.0.1',
      '--config',
      'client/vite.config.js',
      'client',
    ],
    { env, stdio: 'inherit', windowsHide: true },
  ),
];
let stopping = false;
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  children.forEach((child) => child.kill());
  // Test runners may terminate the entire process group on Windows. In that case
  // MongoDB's exit cleanup can already be running; let process exit finish cleanup.
  try {
    await mongo.stop({ doCleanup: false });
  } catch (error) {
    if (process.platform !== 'win32') {
      console.error(error.message);
      code = 1;
    }
  }
  process.exit(code);
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop());
children.forEach((child) => {
  child.on('error', (error) => {
    console.error(error.message);
    stop(1);
  });
  child.on('exit', (code) => {
    if (!stopping) stop(code || 0);
  });
});
