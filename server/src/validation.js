import { z } from 'zod';
import { STATUSES, PRIORITIES, CATEGORIES } from './models/Ticket.js';

const fields = {
  title: z.string().trim().min(3, 'Use at least 3 characters').max(120),
  description: z.string().trim().min(10, 'Add at least 10 characters of detail').max(5000),
  requester: z.string().trim().min(2).max(80),
  email: z
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  assignee: z.string().trim().max(80),
  status: z.enum(STATUSES),
  priority: z.enum(PRIORITIES),
  category: z.enum(CATEGORIES),
};

export const createTicketSchema = z.strictObject({
  ...fields,
  assignee: fields.assignee.default(''),
  status: fields.status.default('open'),
  priority: fields.priority.default('medium'),
  category: fields.category.default('General'),
});
export const updateTicketSchema = z
  .strictObject(fields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'Provide at least one field to update');
export const noteSchema = z.strictObject({ message: z.string().trim().min(1).max(2000) });
export const querySchema = z.strictObject({
  search: z.string().trim().max(100).default(''),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  category: z.enum(CATEGORIES).optional(),
  sort: z.enum(['newest', 'oldest', 'priority']).default('newest'),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export function parse(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) {
    const error = new Error('Please check the submitted fields.');
    error.status = 400;
    error.details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    throw error;
  }
  return result.data;
}
