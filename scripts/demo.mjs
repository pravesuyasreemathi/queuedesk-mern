import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { seedIfEmpty } from '../server/src/seed.js';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const dbPath = path.join(root, '.local', 'mongodb');
await mkdir(dbPath, { recursive: true });
let mongo;
let stopping = false;
const children = [];
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill();
  await mongoose.disconnect();
  if (mongo) await mongo.stop({ doCleanup: false });
  process.exit(code);
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop());

try {
  mongo = await MongoMemoryServer.create({
    binary: { downloadDir: path.join(root, '.local', 'mongodb-binaries') },
    instance: { dbPath, storageEngine: 'wiredTiger', dbName: 'queuedesk' },
  });
  const uri = mongo.getUri();
  await mongoose.connect(uri);
  await seedIfEmpty();
  await mongoose.disconnect();
  const env = {
    ...process.env,
    MONGODB_URI: uri,
    NODE_ENV: 'development',
    HOST: '127.0.0.1',
    PORT: '4000',
    CLIENT_ORIGIN: 'http://127.0.0.1:5173',
  };
  const api = spawn(process.execPath, ['server/src/index.js'], {
    cwd: root,
    env,
    stdio: 'inherit',
    windowsHide: true,
  });
  const web = spawn(
    process.execPath,
    [
      'node_modules/vite/bin/vite.js',
      '--host',
      '127.0.0.1',
      '--config',
      'client/vite.config.js',
      'client',
    ],
    { cwd: root, env, stdio: 'inherit', windowsHide: true },
  );
  children.push(api, web);
  for (const child of children) {
    child.on('error', (error) => {
      console.error(error.message);
      stop(1);
    });
    child.on('exit', (code) => {
      if (!stopping) stop(code || 0);
    });
  }
  console.log(
    '\nQueueDesk demo: http://127.0.0.1:5173\nReal MongoDB; data persists in .local/mongodb. Ctrl+C stops the demo.\n',
  );
} catch (error) {
  console.error(error.message);
  await stop(1);
}
