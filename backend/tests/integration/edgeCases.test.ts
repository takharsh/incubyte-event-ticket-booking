import jwt from 'jsonwebtoken';
import request from 'supertest';
import { Role } from '@prisma/client';
import { createApp } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/database/prisma';
import { createTestUser } from '../helpers/auth';
import { resetDatabase } from '../helpers/db';

const app = createApp();

describe('Edge Cases, Error Handling & Security Checks', () => {
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    await resetDatabase();
    const admin = await createTestUser({ role: Role.ADMIN, email: 'edge-admin@test.com' });
    const user = await createTestUser({ role: Role.USER, email: 'edge-user@test.com' });
    adminToken = admin.token;
    userToken = user.token;
  });

  it('returns 200 on health check and 404 on unknown routes', async () => {
    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.data.status).toBe('ok');

    const unknownRes = await request(app).get('/api/does-not-exist');
    expect(unknownRes.status).toBe(404);
    expect(unknownRes.body.error.code).toBe('ROUTE_NOT_FOUND');
  });

  it('returns 400 INVALID_JSON on malformed JSON payload', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('rejects expired JWT tokens with 401 Unauthorized', async () => {
    const expiredToken = jwt.sign(
      { sub: '00000000-0000-0000-0000-000000000001', email: 'a@b.com', role: 'USER' },
      env.JWT_SECRET,
      { expiresIn: -10 }
    );

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_TOKEN');
  });

  it('handles GET /api/events/:id, includePast, and 404 for nonexistent event/booking UUIDs', async () => {
    const future = new Date(Date.now() + 86400000);
    const past = new Date(Date.now() - 86400000);

    const created = await prisma.event.create({
      data: {
        eventCode: 'DETAIL-01',
        name: 'Detail Check Event',
        venue: 'Chennai Hall',
        category: 'Arts',
        description: 'Testing single event endpoint and date filters.',
        dateTime: future,
        ticketPrice: 450,
        totalSeats: 30,
        availableSeats: 30
      }
    });

    await prisma.event.create({
      data: {
        eventCode: 'PAST-CHECK',
        name: 'Past Event Check',
        venue: 'Chennai Hall',
        category: 'Arts',
        description: 'Past event for includePast query verification.',
        dateTime: past,
        ticketPrice: 450,
        totalSeats: 30,
        availableSeats: 30
      }
    });

    const detailRes = await request(app).get(`/api/events/${created.id}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.event.eventCode).toBe('DETAIL-01');

    const includePastRes = await request(app)
      .get('/api/events')
      .query({ includePast: 'true' });
    expect(includePastRes.status).toBe(200);
    expect(includePastRes.body.data.events).toHaveLength(2);

    const rangeRes = await request(app)
      .get('/api/events/search')
      .query({
        startDate: new Date(Date.now() + 3600000).toISOString(),
        endDate: new Date(Date.now() + 172800000).toISOString(),
        name: 'Detail'
      });
    expect(rangeRes.status).toBe(200);
    expect(rangeRes.body.data.events).toHaveLength(1);

    const missingId = '00000000-0000-4000-8000-000000000099';
    expect((await request(app).get(`/api/events/${missingId}`)).status).toBe(404);
    expect(
      (
        await request(app)
          .put(`/api/events/${missingId}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ name: 'Missing' })
      ).status
    ).toBe(404);
    expect(
      (
        await request(app)
          .delete(`/api/events/${missingId}`)
          .set('Authorization', `Bearer ${adminToken}`)
      ).status
    ).toBe(404);
    expect(
      (
        await request(app)
          .post(`/api/events/${missingId}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: 1 })
      ).status
    ).toBe(404);
    expect(
      (
        await request(app)
          .post(`/api/bookings/${missingId}/cancel`)
          .set('Authorization', `Bearer ${userToken}`)
      ).status
    ).toBe(404);
    expect(
      (
        await request(app)
          .post(`/api/events/${created.id}/add-seats`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ seats: 0 })
      ).status
    ).toBe(400);
  });
});
