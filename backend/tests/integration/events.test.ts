import request from 'supertest';
import { Role } from '@prisma/client';
import { createApp } from '../../src/app';
import { prisma } from '../../src/database/prisma';
import { createTestUser } from '../helpers/auth';
import { resetDatabase } from '../helpers/db';

const app = createApp();

const futureDate = (daysAhead: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString();
};

describe('Event Management API (/api/events)', () => {
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    await resetDatabase();
    const admin = await createTestUser({ role: Role.ADMIN, email: 'admin@events.test' });
    const user = await createTestUser({ role: Role.USER, email: 'user@events.test' });
    adminToken = admin.token;
    userToken = user.token;
  });

  describe('POST /api/events', () => {
    const validPayload = {
      eventCode: 'TECH-2027-01',
      name: 'Global Systems Summit',
      venue: 'Bengaluru Convention Center',
      category: 'Technology',
      description: 'Deep dive into distributed systems and clean architecture.',
      dateTime: futureDate(15),
      ticketPrice: 1499.5,
      totalSeats: 200
    };

    it('allows ADMIN to create an event and initializes availableSeats = totalSeats', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.event).toMatchObject({
        eventCode: 'TECH-2027-01',
        name: 'Global Systems Summit',
        venue: 'Bengaluru Convention Center',
        category: 'Technology',
        ticketPrice: 1499.5,
        totalSeats: 200,
        availableSeats: 200
      });
    });

    it('rejects event creation by non-ADMIN user with 403 Forbidden', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validPayload);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('rejects duplicate eventCode with 409 Conflict', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload);

      const dupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validPayload, name: 'Another Event' });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.success).toBe(false);
      expect(dupRes.body.error.message).toMatch(/event code/i);
    });
  });

  describe('GET /api/events and GET /api/events/search', () => {
    beforeEach(async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'MUSIC-01',
            name: 'Indie Horizon Live',
            venue: 'Mumbai Dome',
            category: 'Music',
            description: 'Live indie rock concert.',
            dateTime: new Date(futureDate(5)),
            ticketPrice: 999,
            totalSeats: 100,
            availableSeats: 100
          },
          {
            eventCode: 'TECH-02',
            name: 'TypeScript Conf',
            venue: 'Hyderabad Hub',
            category: 'Technology',
            description: 'Type-level programming and Node.js.',
            dateTime: new Date(futureDate(20)),
            ticketPrice: 2500,
            totalSeats: 150,
            availableSeats: 150
          },
          {
            eventCode: 'PAST-01',
            name: 'Old Concert',
            venue: 'Mumbai Dome',
            category: 'Music',
            description: 'Past event.',
            dateTime: new Date(futureDate(-5)),
            ticketPrice: 500,
            totalSeats: 50,
            availableSeats: 50
          }
        ]
      });
    });

    it('lists upcoming events sorted by dateTime ascending', async () => {
      const res = await request(app).get('/api/events');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.events).toHaveLength(2);
      expect(res.body.data.events[0].eventCode).toBe('MUSIC-01');
      expect(res.body.data.events[1].eventCode).toBe('TECH-02');
    });

    it('searches by name, venue, category, date range, and price range', async () => {
      const byVenue = await request(app).get('/api/events/search').query({ venue: 'Mumbai' });
      expect(byVenue.status).toBe(200);
      expect(byVenue.body.data.events).toHaveLength(1);
      expect(byVenue.body.data.events[0].eventCode).toBe('MUSIC-01');

      const byPriceAndCategory = await request(app)
        .get('/api/events/search')
        .query({ category: 'Technology', minPrice: 2000, maxPrice: 3000 });
      expect(byPriceAndCategory.status).toBe(200);
      expect(byPriceAndCategory.body.data.events).toHaveLength(1);
      expect(byPriceAndCategory.body.data.events[0].eventCode).toBe('TECH-02');

      const byKeyword = await request(app).get('/api/events/search').query({ q: 'Horizon' });
      expect(byKeyword.status).toBe(200);
      expect(byKeyword.body.data.events).toHaveLength(1);
    });
  });

  describe('PUT /api/events/:id and DELETE /api/events/:id', () => {
    let eventId: string;

    beforeEach(async () => {
      const created = await prisma.event.create({
        data: {
          eventCode: 'CONF-100',
          name: 'Original Event',
          venue: 'Delhi Hall',
          category: 'Business',
          description: 'Business networking.',
          dateTime: new Date(futureDate(10)),
          ticketPrice: 1200,
          totalSeats: 100,
          availableSeats: 80
        }
      });
      eventId = created.id;

      await prisma.event.create({
        data: {
          eventCode: 'CONF-200',
          name: 'Second Event',
          venue: 'Pune Arena',
          category: 'Business',
          description: 'Second business event.',
          dateTime: new Date(futureDate(12)),
          ticketPrice: 1500,
          totalSeats: 100,
          availableSeats: 100
        }
      });
    });

    it('allows ADMIN to update event details and adjusts availableSeats proportionally', async () => {
      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Event Name',
          ticketPrice: 1350,
          totalSeats: 120
        });

      expect(res.status).toBe(200);
      expect(res.body.data.event.name).toBe('Updated Event Name');
      expect(res.body.data.event.ticketPrice).toBe(1350);
      expect(res.body.data.event.totalSeats).toBe(120);
      expect(res.body.data.event.availableSeats).toBe(100);
    });

    it('rejects update if new eventCode conflicts with another event', async () => {
      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'CONF-200' });

      expect(res.status).toBe(409);
    });

    it('rejects update if totalSeats is reduced below already booked seats', async () => {
      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ totalSeats: 10 });

      expect(res.status).toBe(400);
    });

    it('forbids non-ADMIN from updating or deleting events', async () => {
      const putRes = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked' });
      expect(putRes.status).toBe(403);

      const delRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(delRes.status).toBe(403);
    });

    it('allows ADMIN to delete an event', async () => {
      const res = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      const found = await prisma.event.findUnique({ where: { id: eventId } });
      expect(found).toBeNull();
    });
  });
});
