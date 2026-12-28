import mongoose from 'mongoose';

export const STATUSES = ['open', 'in_progress', 'resolved'];
export const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
export const CATEGORIES = ['General', 'Technical', 'Billing', 'Feature request'];

const activitySchema = new mongoose.Schema(
  {
    message: { type: String, required: true, maxlength: 2200 },
    kind: { type: String, enum: ['event', 'note'], default: 'event' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const ticketSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true, unique: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    requester: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    assignee: { type: String, trim: true, default: '', maxlength: 80 },
    status: { type: String, enum: STATUSES, default: 'open' },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    category: { type: String, enum: CATEGORIES, default: 'General' },
    activity: { type: [activitySchema], default: [] },
  },
  { timestamps: true, optimisticConcurrency: true },
);

ticketSchema.index({ status: 1, createdAt: -1 });
export const Ticket = mongoose.model('Ticket', ticketSchema);
const counterSchema = new mongoose.Schema({ _id: String, value: { type: Number, default: 1000 } });
export const Counter = mongoose.model('Counter', counterSchema);

export async function nextTicketNumber() {
  // The counter is initialized at startup; the atomic increment supports concurrent creates.
  const counter = await Counter.findByIdAndUpdate(
    'tickets',
    { $inc: { value: 1 } },
    { returnDocument: 'after' },
  );
  if (!counter) throw new Error('Ticket counter has not been initialized');
  return counter.value;
}

export async function initializeDatabase() {
  await Ticket.init();
  await Counter.updateOne({ _id: 'tickets' }, { $setOnInsert: { value: 1000 } }, { upsert: true });
}
