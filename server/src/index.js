import mongoose from 'mongoose';
import { createApp } from './app.js';
import { config } from './config.js';
import { initializeDatabase } from './models/Ticket.js';

try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
  await initializeDatabase();
  const server = createApp().listen(config.port, config.host, () =>
    console.log(`QueueDesk API: http://localhost:${config.port}`),
  );
  server.on('error', async (error) => {
    console.error(error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.on(signal, () => {
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 8000).unref();
    });
  }
} catch (error) {
  console.error(
    `Cannot start QueueDesk: ${error.message}\nCheck MONGODB_URI in .env, or run npm run demo for a local database.`,
  );
  await mongoose.disconnect();
  process.exit(1);
}
