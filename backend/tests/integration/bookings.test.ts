import request from 'supertest';
import { BookingStatus, Role } from '@prisma/client';
import { createApp } from '../../src/app';
import { prisma } from '../../src/database/prisma';
import { createTestUser } from '../helpers/auth';
import { resetDatabase } from '../helpers/db';

const app = createApp();

const relativeDate = (hoursFromNow: number): Date => {
  return new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
};

describe('Booking, Cancellation, Seat Management & Concurrency (/api/events/:id/book, /api/bookings)', () => {
  let adminToken: string;
  let user1Token: string;
  let user1Id: string;
  let user2Token: string;
  let user2Id: string;
  let upcomingEventId: string;
  let pastEventId: string;

  beforeEach(async () => {
    await resetDatabase();

    const admin = await createTestUser({ role: Role.ADMIN, email: 'admin@book.test' });
    const user1 = await createTestUser({ role: Role.USER, email: 'user1@book.test' });
    const user2 = await createTestUser({ role: Role.USER, email: 'user2@book.test' });

    adminToken = admin.token;
    user1Token = user1.token;
    user1Id = user1.id;
    user2Token = user2.token;
    user2Id = user2.id;

    const upcoming = await prisma.event.create({
      data: {
        eventCode: 'CONCERT-101',
        name: 'Midnight Symphony',
        venue: 'Grand Opera House',
        category: 'Music',
        description: 'Orchestral performance under the stars.',
        dateTime: relativeDate(72),
        ticketPrice: 500,
        totalSeats: 10,
        availableSeats: 10
      }
    });
    upcomingEventId = upcoming.id;

    const past = await prisma.event.create({
      data: {
        eventCode: 'PAST-999',
        name: 'Yesterday Expo',
        venue: 'Old Expo Hall',
        category: 'Technology',
        description: 'Already happened.',
        dateTime: relativeDate(-24),
        ticketPrice: 300,
        totalSeats: 10,
        availableSeats: 10
      }
    });
    pastEventId = past.id;
  });

  describe('POST /api/events/:id/book', () => {
    it('books valid tickets, snapshots ticketPrice, computes totalPrice, and decrements availableSeats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.booking).toMatchObject({
        userId: user1Id,
        eventId: upcomingEventId,
        tickets: 3,
        ticketPrice: 500,
        totalPrice: 1500,
        status: BookingStatus.CONFIRMED
      });
      expect(res.body.data.booking.bookedAt).toBeDefined();

      const updatedEvent = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(updatedEvent?.availableSeats).toBe(7);
    });

    it('preserves historical booking price when event ticketPrice is updated later', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });
      expect(bookRes.status).toBe(201);
      expect(bookRes.body.data.booking.totalPrice).toBe(1000);

      await request(app)
        .put(`/api/events/${upcomingEventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 900 });

      const historyRes = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(historyRes.status).toBe(200);
      expect(historyRes.body.data.bookings[0].ticketPrice).toBe(500);
      expect(historyRes.body.data.bookings[0].totalPrice).toBe(1000);
    });

    it.each([0, -2, 1.5, 'two', null])(
      'rejects invalid ticket quantity (%p) and never modifies availableSeats',
      async (invalidTickets) => {
        const res = await request(app)
          .post(`/api/events/${upcomingEventId}/book`)
          .set('Authorization', `Bearer ${user1Token}`)
          .send({ tickets: invalidTickets });

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);

        const event = await prisma.event.findUnique({ where: { id: upcomingEventId } });
        expect(event?.availableSeats).toBe(10);
      }
    );

    it('rejects booking more tickets than available seats without modifying seats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 11 });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INSUFFICIENT_SEATS');

      const event = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(event?.availableSeats).toBe(10);
    });

    it('rejects booking a past event', async () => {
      const res = await request(app)
        .post(`/api/events/${pastEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('EVENT_ALREADY_STARTED');

      const event = await prisma.event.findUnique({ where: { id: pastEventId } });
      expect(event?.availableSeats).toBe(10);
    });

    it('prevents overselling under simultaneous concurrent booking requests', async () => {
      await prisma.event.update({
        where: { id: upcomingEventId },
        data: { totalSeats: 3, availableSeats: 3 }
      });

      const concurrentRequests = Array.from({ length: 6 }, (_, idx) =>
        request(app)
          .post(`/api/events/${upcomingEventId}/book`)
          .set('Authorization', `Bearer ${idx % 2 === 0 ? user1Token : user2Token}`)
          .send({ tickets: 1 })
      );

      const responses = await Promise.all(concurrentRequests);
      const succeeded = responses.filter((r) => r.status === 201);
      const rejected = responses.filter((r) => r.status === 400);

      expect(succeeded).toHaveLength(3);
      expect(rejected).toHaveLength(3);

      const eventAfter = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(eventAfter?.availableSeats).toBe(0);

      const confirmedBookings = await prisma.booking.findMany({
        where: { eventId: upcomingEventId, status: BookingStatus.CONFIRMED }
      });
      const totalBooked = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
      expect(totalBooked).toBe(3);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows ADMIN to add seats and increments both totalSeats and availableSeats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 25 });

      expect(res.status).toBe(200);
      expect(res.body.data.event.totalSeats).toBe(35);
      expect(res.body.data.event.availableSeats).toBe(35);
    });

    it('forbids non-ADMIN from adding seats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ seats: 10 });

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the authenticated user booking history with event details', async () => {
      await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ tickets: 4 });

      const user1History = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(user1History.status).toBe(200);
      expect(user1History.body.data.bookings).toHaveLength(1);
      expect(user1History.body.data.bookings[0].userId).toBe(user1Id);
      expect(user1History.body.data.bookings[0].tickets).toBe(2);
      expect(user1History.body.data.bookings[0].event.eventCode).toBe('CONCERT-101');
      expect(user1History.body.data.bookings.some((b: { userId: string }) => b.userId === user2Id)).toBe(false);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    let user1BookingId: string;

    beforeEach(async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 4 });
      user1BookingId = bookRes.body.data?.booking?.id;
    });

    it('allows booking owner to cancel before event starts and restores seats', async () => {
      const res = await request(app)
        .post(`/api/bookings/${user1BookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.booking.status).toBe(BookingStatus.CANCELLED);

      const eventAfter = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(eventAfter?.availableSeats).toBe(10);
    });

    it('forbids another user from cancelling someone else booking', async () => {
      const res = await request(app)
        .post(`/api/bookings/${user1BookingId}/cancel`)
        .set('Authorization', `Bearer ${user2Token}`);

      expect(res.status).toBe(403);

      const eventAfter = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(eventAfter?.availableSeats).toBe(6);
    });

    it('prevents cancelling a booking after the event has already started', async () => {
      await prisma.event.update({
        where: { id: upcomingEventId },
        data: { dateTime: relativeDate(-1) }
      });

      const res = await request(app)
        .post(`/api/bookings/${user1BookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('EVENT_ALREADY_STARTED');

      const eventAfter = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(eventAfter?.availableSeats).toBe(6);
    });

    it('prevents double cancellation and never restores seats twice', async () => {
      const firstCancel = await request(app)
        .post(`/api/bookings/${user1BookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(firstCancel.status).toBe(200);

      const secondCancel = await request(app)
        .post(`/api/bookings/${user1BookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(secondCancel.status).toBe(400);
      expect(secondCancel.body.error.code).toBe('BOOKING_ALREADY_CANCELLED');

      const eventAfter = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(eventAfter?.availableSeats).toBe(10);
    });

    it('handles simultaneous cancellation requests safely without restoring seats twice', async () => {
      const [r1, r2] = await Promise.all([
        request(app)
          .post(`/api/bookings/${user1BookingId}/cancel`)
          .set('Authorization', `Bearer ${user1Token}`),
        request(app)
          .post(`/api/bookings/${user1BookingId}/cancel`)
          .set('Authorization', `Bearer ${user1Token}`)
      ]);

      const statuses = [r1.status, r2.status].sort();
      expect(statuses).toEqual([200, 400]);

      const eventAfter = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(eventAfter?.availableSeats).toBe(10);
    });
  });

  describe('GET /api/admin/stats', () => {
    it('returns platform metrics for ADMIN and forbids USER', async () => {
      await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });

      const userRes = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${user1Token}`);
      expect(userRes.status).toBe(403);

      const adminRes = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminRes.status).toBe(200);
      expect(adminRes.body.data.stats).toMatchObject({
        totalEvents: 2,
        upcomingEvents: 1,
        totalBookings: 1,
        confirmedBookings: 1,
        cancelledBookings: 0,
        totalRevenue: 1000
      });
    });
  });
});
