import { z } from 'zod';

export const bookingIdParamSchema = z.object({
  id: z.string().uuid('Invalid booking ID format')
});

export const bookTicketsSchema = z.object({
  tickets: z
    .number({
      required_error: 'Ticket quantity is required',
      invalid_type_error: 'Ticket quantity must be a whole number'
    })
    .int('Ticket quantity must be a whole number')
    .min(1, 'Ticket quantity must be at least 1')
});

export const addSeatsSchema = z.object({
  seats: z
    .number({
      required_error: 'Seat count is required',
      invalid_type_error: 'Seat count must be a whole number'
    })
    .int('Seat count must be a whole number')
    .min(1, 'Seat count must be at least 1')
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
