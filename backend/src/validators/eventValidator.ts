import { z } from 'zod';

const isoDateString = z
  .string({ required_error: 'Date and time is required' })
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid date/time format');

export const eventIdParamSchema = z.object({
  id: z.string().uuid('Invalid event ID format')
});

export const createEventSchema = z.object({
  eventCode: z
    .string({ required_error: 'Event code is required' })
    .trim()
    .min(2, 'Event code must be at least 2 characters')
    .max(40, 'Event code must not exceed 40 characters')
    .transform((val) => val.toUpperCase()),
  name: z
    .string({ required_error: 'Event name is required' })
    .trim()
    .min(3, 'Event name must be at least 3 characters')
    .max(150, 'Event name must not exceed 150 characters'),
  venue: z
    .string({ required_error: 'Venue is required' })
    .trim()
    .min(2, 'Venue must be at least 2 characters')
    .max(150, 'Venue must not exceed 150 characters'),
  category: z
    .string({ required_error: 'Category is required' })
    .trim()
    .min(2, 'Category must be at least 2 characters')
    .max(60, 'Category must not exceed 60 characters'),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(3000, 'Description must not exceed 3000 characters'),
  dateTime: isoDateString,
  ticketPrice: z
    .number({ invalid_type_error: 'Ticket price must be a number' })
    .finite('Ticket price must be finite')
    .min(0, 'Ticket price cannot be negative'),
  totalSeats: z
    .number({ invalid_type_error: 'Total seats must be a number' })
    .int('Total seats must be a whole number')
    .min(1, 'Total seats must be at least 1')
});

export const updateEventSchema = z
  .object({
    eventCode: z
      .string()
      .trim()
      .min(2, 'Event code must be at least 2 characters')
      .max(40, 'Event code must not exceed 40 characters')
      .transform((val) => val.toUpperCase())
      .optional(),
    name: z.string().trim().min(3).max(150).optional(),
    venue: z.string().trim().min(2).max(150).optional(),
    category: z.string().trim().min(2).max(60).optional(),
    description: z.string().trim().min(10).max(3000).optional(),
    dateTime: isoDateString.optional(),
    ticketPrice: z.number().finite().min(0).optional(),
    totalSeats: z.number().int().min(1).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  });

export const searchEventsQuerySchema = z.object({
  q: z.string().trim().optional(),
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().optional(),
  startDate: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid startDate')
    .optional(),
  endDate: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid endDate')
    .optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sortBy: z.enum(['dateTime', 'ticketPrice', 'name', 'availableSeats']).default('dateTime'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  includePast: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional()
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>;
