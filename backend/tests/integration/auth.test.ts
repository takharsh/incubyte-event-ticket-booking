import request from 'supertest';
import bcrypt from 'bcrypt';
import { createApp } from '../../src/app';
import { prisma } from '../../src/database/prisma';
import { resetDatabase } from '../helpers/db';

const app = createApp();

describe('Authentication API (/api/auth)', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user, hashes password, returns JWT, and defaults role to USER', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Aarav Mehta',
        email: 'Aarav@Example.com',
        password: 'Password123!'
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user).toMatchObject({
        name: 'Aarav Mehta',
        email: 'aarav@example.com',
        role: 'USER'
      });
      expect(res.body.data.user.password).toBeUndefined();

      const dbUser = await prisma.user.findUnique({ where: { email: 'aarav@example.com' } });
      expect(dbUser).not.toBeNull();
      expect(dbUser?.password).not.toBe('Password123!');
      const isValidHash = await bcrypt.compare('Password123!', dbUser!.password);
      expect(isValidHash).toBe(true);
    });

    it('prevents privilege escalation when role ADMIN is passed during registration', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Sneaky User',
        email: 'sneaky@example.com',
        password: 'Password123!',
        role: 'ADMIN'
      });

      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe('USER');
    });

    it('returns 409 Conflict for duplicate email registration', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'First User',
        email: 'dup@example.com',
        password: 'Password123!'
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Second User',
        email: 'DUP@example.com',
        password: 'Password123!'
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toMatch(/email/i);
    });

    it('returns 400 Validation Error for invalid registration payload', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123'
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      const passwordHash = await bcrypt.hash('StrongPass99!', 10);
      await prisma.user.create({
        data: {
          name: 'Priya Sharma',
          email: 'priya@example.com',
          password: passwordHash,
          role: 'USER'
        }
      });
    });

    it('logs in with valid credentials and returns JWT token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'PRIYA@example.com',
        password: 'StrongPass99!'
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user).toMatchObject({
        name: 'Priya Sharma',
        email: 'priya@example.com',
        role: 'USER'
      });
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('returns 401 Unauthorized for wrong password', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'priya@example.com',
        password: 'WrongPassword!'
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('returns 401 Unauthorized for unknown email', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'StrongPass99!'
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });
  });

  describe('GET /api/auth/me (JWT Authentication)', () => {
    it('returns current user profile with valid Bearer token', async () => {
      const registerRes = await request(app).post('/api/auth/register').send({
        name: 'Me User',
        email: 'me@example.com',
        password: 'Password123!'
      });
      const token = registerRes.body.data.token as string;

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user).toMatchObject({
        name: 'Me User',
        email: 'me@example.com',
        role: 'USER'
      });
      expect(meRes.body.data.user.password).toBeUndefined();
    });

    it('returns 401 when Authorization header is missing or malformed', async () => {
      const missingRes = await request(app).get('/api/auth/me');
      expect(missingRes.status).toBe(401);

      const invalidRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(invalidRes.status).toBe(401);
    });
  });
});
