import mongoose from 'mongoose';
import { config } from './config.js';
import { Ticket, Counter, initializeDatabase } from './models/Ticket.js';
import { seedData } from './seedData.js';

export async function seedIfEmpty() {
  await initializeDatabase();
  if ((await Ticket.countDocuments()) > 0) {
    console.log('Database already has tickets; seed skipped.');
    return;
  }
  await Ticket.insertMany(seedData());
  await Counter.updateOne({ _id: 'tickets' }, { $max: { value: 1012 } });
  console.log('Created 12 fictional demo tickets.');
}

if (
  process.argv[1] &&
  import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1]).href
) {
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
    await seedIfEmpty();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
