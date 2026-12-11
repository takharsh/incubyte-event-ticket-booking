import { BookingStatus, Prisma } from '@prisma/client';
import { prisma } from '../database/prisma';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/AppError';
import { SerializedEvent, serializeEvent } from './eventService';

export interface SerializedBooking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  ticketPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: Date;
  updatedAt: Date;
  event?: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: Date;
    ticketPrice: number;
    availableSeats: number;
  };
}

export interface AdminStats {
  totalEvents: number;
  upcomingEvents: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  totalTicketsSold: number;
}

interface LockedEventRow {
  id: string;
  availableSeats: number;
  ticketPrice: Prisma.Decimal;
  dateTime: Date;
}

interface LockedBookingRow {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  status: BookingStatus;
}

const serializeBooking = (booking: {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  ticketPrice: Prisma.Decimal;
  totalPrice: Prisma.Decimal;
  status: BookingStatus;
  bookedAt: Date;
  updatedAt: Date;
  event?: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: Date;
    ticketPrice: Prisma.Decimal;
    availableSeats: number;
  };
}): SerializedBooking => ({
  id: booking.id,
  userId: booking.userId,
  eventId: booking.eventId,
  tickets: booking.tickets,
  ticketPrice: Number(booking.ticketPrice),
  totalPrice: Number(booking.totalPrice),
  status: booking.status,
  bookedAt: booking.bookedAt,
  updatedAt: booking.updatedAt,
  ...(booking.event
    ? {
        event: {
          id: booking.event.id,
          eventCode: booking.event.eventCode,
          name: booking.event.name,
          venue: booking.event.venue,
          category: booking.event.category,
          dateTime: booking.event.dateTime,
          ticketPrice: Number(booking.event.ticketPrice),
          availableSeats: booking.event.availableSeats
        }
      }
    : {})
});

export const bookEventTickets = async (
  userId: string,
  eventId: string,
  tickets: number
): Promise<SerializedBooking> => {
  return prisma.$transaction(async (tx) => {
    // Acquire a pessimistic row-level lock on the target event to prevent concurrent overselling.
    const lockedEvents = await tx.$queryRaw<LockedEventRow[]>`
      SELECT id, "availableSeats", "ticketPrice", "dateTime"
      FROM "events"
      WHERE id = ${eventId}
      FOR UPDATE
    `;

    const event = lockedEvents[0];
    if (!event) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    if (new Date(event.dateTime) <= new Date()) {
      throw new BadRequestError(
        'Cannot book tickets for an event that has already started or passed',
        'EVENT_ALREADY_STARTED'
      );
    }

    if (event.availableSeats < tickets) {
      throw new BadRequestError(
        `Only ${event.availableSeats} seat(s) remaining for this event`,
        'INSUFFICIENT_SEATS'
      );
    }

    const unitPrice = new Prisma.Decimal(event.ticketPrice);
    const totalPrice = unitPrice.mul(tickets);

    await tx.event.update({
      where: { id: eventId },
      data: {
        availableSeats: {
          decrement: tickets
        }
      }
    });

    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        ticketPrice: unitPrice,
        totalPrice,
        status: BookingStatus.CONFIRMED
      },
      include: {
        event: {
          select: {
            id: true,
            eventCode: true,
            name: true,
            venue: true,
            category: true,
            dateTime: true,
            ticketPrice: true,
            availableSeats: true
          }
        }
      }
    });

    return serializeBooking(booking);
  });
};

export const addEventSeats = async (
  eventId: string,
  seats: number
): Promise<SerializedEvent> => {
  return prisma.$transaction(async (tx) => {
    const lockedEvents = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM "events" WHERE id = ${eventId} FOR UPDATE
    `;

    if (lockedEvents.length === 0) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    const updated = await tx.event.update({
      where: { id: eventId },
      data: {
        totalSeats: { increment: seats },
        availableSeats: { increment: seats }
      }
    });

    return serializeEvent(updated);
  });
};

export const getUserBookings = async (userId: string): Promise<SerializedBooking[]> => {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: {
      event: {
        select: {
          id: true,
          eventCode: true,
          name: true,
          venue: true,
          category: true,
          dateTime: true,
          ticketPrice: true,
          availableSeats: true
        }
      }
    },
    orderBy: { bookedAt: 'desc' }
  });

  return bookings.map(serializeBooking);
};

export const cancelBooking = async (
  userId: string,
  bookingId: string
): Promise<SerializedBooking> => {
  return prisma.$transaction(async (tx) => {
    // Lock the booking row to ensure simultaneous cancellation requests cannot restore seats twice.
    const lockedBookings = await tx.$queryRaw<LockedBookingRow[]>`
      SELECT id, "userId", "eventId", tickets, status
      FROM "bookings"
      WHERE id = ${bookingId}
      FOR UPDATE
    `;

    const booking = lockedBookings[0];
    if (!booking) {
      throw new NotFoundError('Booking not found', 'BOOKING_NOT_FOUND');
    }

    if (booking.userId !== userId) {
      throw new ForbiddenError(
        'You are not authorized to cancel another user’s booking',
        'FORBIDDEN_BOOKING_ACCESS'
      );
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestError('Booking has already been cancelled', 'BOOKING_ALREADY_CANCELLED');
    }

    const lockedEvents = await tx.$queryRaw<Array<{ id: string; dateTime: Date }>>`
      SELECT id, "dateTime"
      FROM "events"
      WHERE id = ${booking.eventId}
      FOR UPDATE
    `;

    const event = lockedEvents[0];
    if (!event) {
      throw new NotFoundError('Associated event not found', 'EVENT_NOT_FOUND');
    }

    if (new Date(event.dateTime) <= new Date()) {
      throw new BadRequestError(
        'Bookings cannot be cancelled after the event has started',
        'EVENT_ALREADY_STARTED'
      );
    }

    await tx.event.update({
      where: { id: booking.eventId },
      data: {
        availableSeats: {
          increment: booking.tickets
        }
      }
    });

    const updatedBooking = await tx.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.CANCELLED
      },
      include: {
        event: {
          select: {
            id: true,
            eventCode: true,
            name: true,
            venue: true,
            category: true,
            dateTime: true,
            ticketPrice: true,
            availableSeats: true
          }
        }
      }
    });

    return serializeBooking(updatedBooking);
  });
};

export const getAdminStats = async (): Promise<AdminStats> => {
  const now = new Date();

  const [totalEvents, upcomingEvents, totalBookings, cancelledBookings, confirmedAgg] =
    await Promise.all([
      prisma.event.count(),
      prisma.event.count({ where: { dateTime: { gt: now } } }),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: BookingStatus.CANCELLED } }),
      prisma.booking.aggregate({
        where: { status: BookingStatus.CONFIRMED },
        _count: { id: true },
        _sum: {
          totalPrice: true,
          tickets: true
        }
      })
    ]);

  return {
    totalEvents,
    upcomingEvents,
    totalBookings,
    confirmedBookings: confirmedAgg._count.id,
    cancelledBookings,
    totalRevenue: Number(confirmedAgg._sum.totalPrice ?? 0),
    totalTicketsSold: confirmedAgg._sum.tickets ?? 0
  };
};
