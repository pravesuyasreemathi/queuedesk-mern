import { Router } from 'express';
import mongoose from 'mongoose';
import { Ticket, nextTicketNumber } from '../models/Ticket.js';
import {
  parse,
  createTicketSchema,
  updateTicketSchema,
  noteSchema,
  querySchema,
} from '../validation.js';

export const ticketsRouter = Router();
const statusLabel = (value) =>
  ({ open: 'Open', in_progress: 'In progress', resolved: 'Resolved' })[value];
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function notFound() {
  return Object.assign(new Error('Ticket not found.'), { status: 404 });
}

ticketsRouter.get('/stats', async (_req, res) => {
  const [result] = await Ticket.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        open: { $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
        urgent: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ['$priority', 'urgent'] }, { $ne: ['$status', 'resolved'] }] },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);
  const { _id, ...stats } = result || { total: 0, open: 0, inProgress: 0, resolved: 0, urgent: 0 };
  res.json({ data: stats });
});

ticketsRouter.get('/', async (req, res) => {
  const { search, status, priority, category, sort, page, limit } = parse(querySchema, req.query);
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: regex }, { requester: regex }, { email: regex }, { assignee: regex }];
    const number = Number(search.replace(/^#?(QD-)?/i, ''));
    if (Number.isInteger(number) && number > 0) filter.$or.push({ number });
  }
  const stages = [{ $match: filter }];
  if (sort === 'priority')
    stages.push({
      $addFields: {
        priorityRank: { $indexOfArray: [['urgent', 'high', 'medium', 'low'], '$priority'] },
      },
    });
  stages.push({
    $sort:
      sort === 'priority'
        ? { priorityRank: 1, createdAt: -1, _id: -1 }
        : { createdAt: sort === 'oldest' ? 1 : -1, _id: -1 },
  });
  stages.push({
    $facet: {
      items: [
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $project: { activity: 0, description: 0, __v: 0, priorityRank: 0 } },
      ],
      count: [{ $count: 'total' }],
    },
  });
  const [result] = await Ticket.aggregate(stages);
  const total = result.count[0]?.total || 0;
  res.json({
    data: result.items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

ticketsRouter.post('/', async (req, res) => {
  const input = parse(createTicketSchema, req.body);
  const ticket = await Ticket.create({
    ...input,
    number: await nextTicketNumber(),
    activity: [{ message: 'Ticket created' }],
  });
  res.status(201).json({ data: ticket });
});

ticketsRouter.param('id', (req, _res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return next(notFound());
  next();
});

ticketsRouter.get('/:id', async (req, res) => {
  const ticket = await Ticket.findById(req.params.id).lean();
  if (!ticket) throw notFound();
  res.json({ data: ticket });
});

ticketsRouter.patch('/:id', async (req, res) => {
  const input = parse(updateTicketSchema, req.body);
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) throw notFound();
  for (const [key, value] of Object.entries(input)) {
    if (ticket[key] !== value) {
      const message =
        key === 'status'
          ? `Status changed to ${statusLabel(value)}`
          : key === 'assignee'
            ? `Assigned to ${value || 'Unassigned'}`
            : `${key[0].toUpperCase() + key.slice(1)} updated`;
      ticket.activity.push({ message });
      ticket[key] = value;
    }
  }
  await ticket.save();
  res.json({ data: ticket });
});

ticketsRouter.post('/:id/notes', async (req, res) => {
  const { message } = parse(noteSchema, req.body);
  const ticket = await Ticket.findByIdAndUpdate(
    req.params.id,
    { $push: { activity: { message, kind: 'note', createdAt: new Date() } }, $inc: { __v: 1 } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!ticket) throw notFound();
  res.status(201).json({ data: ticket });
});

ticketsRouter.delete('/:id', async (req, res) => {
  const ticket = await Ticket.findByIdAndDelete(req.params.id);
  if (!ticket) throw notFound();
  res.status(204).end();
});
