import { Event, Prisma } from '@prisma/client';
import { prisma } from '../database/prisma';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/AppError';
import {
  CreateEventInput,
  SearchEventsQuery,
  UpdateEventInput
} from '../validators/eventValidator';

export interface SerializedEvent {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  description: string;
  dateTime: Date;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  createdAt: Date;
  updatedAt: Date;
}

export const serializeEvent = (event: Event): SerializedEvent => ({
  id: event.id,
  eventCode: event.eventCode,
  name: event.name,
  venue: event.venue,
  category: event.category,
  description: event.description,
  dateTime: event.dateTime,
  ticketPrice: Number(event.ticketPrice),
  totalSeats: event.totalSeats,
  availableSeats: event.availableSeats,
  createdAt: event.createdAt,
  updatedAt: event.updatedAt
});

export const createEvent = async (input: CreateEventInput): Promise<SerializedEvent> => {
  const existing = await prisma.event.findUnique({
    where: { eventCode: input.eventCode }
  });

  if (existing) {
    throw new ConflictError(
      `Event code "${input.eventCode}" already exists`,
      'DUPLICATE_EVENT_CODE'
    );
  }

  const event = await prisma.event.create({
    data: {
      eventCode: input.eventCode,
      name: input.name,
      venue: input.venue,
      category: input.category,
      description: input.description,
      dateTime: new Date(input.dateTime),
      ticketPrice: new Prisma.Decimal(input.ticketPrice.toFixed(2)),
      totalSeats: input.totalSeats,
      availableSeats: input.totalSeats
    }
  });

  return serializeEvent(event);
};

export const listEvents = async (includePast = false): Promise<SerializedEvent[]> => {
  const where: Prisma.EventWhereInput = includePast
    ? {}
    : {
        dateTime: {
          gt: new Date()
        }
      };

  const events = await prisma.event.findMany({
    where,
    orderBy: { dateTime: 'asc' }
  });

  return events.map(serializeEvent);
};

export const searchEvents = async (query: SearchEventsQuery): Promise<SerializedEvent[]> => {
  const conditions: Prisma.EventWhereInput[] = [];

  if (!query.includePast) {
    conditions.push({ dateTime: { gt: new Date() } });
  }

  if (query.q) {
    conditions.push({
      OR: [
        { name: { contains: query.q, mode: 'insensitive' } },
        { venue: { contains: query.q, mode: 'insensitive' } },
        { category: { contains: query.q, mode: 'insensitive' } },
        { eventCode: { contains: query.q, mode: 'insensitive' } }
      ]
    });
  }

  if (query.name) {
    conditions.push({ name: { contains: query.name, mode: 'insensitive' } });
  }

  if (query.venue) {
    conditions.push({ venue: { contains: query.venue, mode: 'insensitive' } });
  }

  if (query.category) {
    conditions.push({ category: { equals: query.category, mode: 'insensitive' } });
  }

  if (query.startDate || query.endDate) {
    conditions.push({
      dateTime: {
        ...(query.startDate ? { gte: new Date(query.startDate) } : {}),
        ...(query.endDate ? { lte: new Date(query.endDate) } : {})
      }
    });
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    conditions.push({
      ticketPrice: {
        ...(query.minPrice !== undefined
          ? { gte: new Prisma.Decimal(query.minPrice.toFixed(2)) }
          : {}),
        ...(query.maxPrice !== undefined
          ? { lte: new Prisma.Decimal(query.maxPrice.toFixed(2)) }
          : {})
      }
    });
  }

  const events = await prisma.event.findMany({
    where: conditions.length > 0 ? { AND: conditions } : undefined,
    orderBy: { [query.sortBy]: query.sortOrder }
  });

  return events.map(serializeEvent);
};

export const getEventById = async (eventId: string): Promise<SerializedEvent> => {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
  }
  return serializeEvent(event);
};

export const updateEvent = async (
  eventId: string,
  input: UpdateEventInput
): Promise<SerializedEvent> => {
  const existing = await prisma.event.findUnique({ where: { id: eventId } });
  if (!existing) {
    throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
  }

  if (input.eventCode && input.eventCode !== existing.eventCode) {
    const codeConflict = await prisma.event.findUnique({
      where: { eventCode: input.eventCode }
    });
    if (codeConflict) {
      throw new ConflictError(
        `Event code "${input.eventCode}" already exists`,
        'DUPLICATE_EVENT_CODE'
      );
    }
  }

  let nextAvailableSeats = existing.availableSeats;
  if (input.totalSeats !== undefined) {
    const bookedSeats = existing.totalSeats - existing.availableSeats;
    if (input.totalSeats < bookedSeats) {
      throw new BadRequestError(
        `Total seats cannot be less than already booked seats (${bookedSeats})`,
        'INVALID_SEAT_CAPACITY'
      );
    }
    nextAvailableSeats = input.totalSeats - bookedSeats;
  }

  const updated = await prisma.event.update({
    where: { id: eventId },
    data: {
      ...(input.eventCode !== undefined ? { eventCode: input.eventCode } : {}),
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.venue !== undefined ? { venue: input.venue } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.dateTime !== undefined ? { dateTime: new Date(input.dateTime) } : {}),
      ...(input.ticketPrice !== undefined
        ? { ticketPrice: new Prisma.Decimal(input.ticketPrice.toFixed(2)) }
        : {}),
      ...(input.totalSeats !== undefined
        ? { totalSeats: input.totalSeats, availableSeats: nextAvailableSeats }
        : {})
    }
  });

  return serializeEvent(updated);
};

export const deleteEvent = async (eventId: string): Promise<void> => {
  const existing = await prisma.event.findUnique({ where: { id: eventId } });
  if (!existing) {
    throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
  }
  await prisma.event.delete({ where: { id: eventId } });
};
