import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../src/config/env';
import { authenticate, authorize } from '../../src/middleware/auth';
import { ForbiddenError, UnauthorizedError } from '../../src/utils/AppError';

describe('Auth Middleware (authenticate & authorize)', () => {
  const mockResponse = {} as Response;

  it('calls next with UnauthorizedError when no token is provided', () => {
    const req = { headers: {} } as Request;
    const next = jest.fn() as NextFunction;

    authenticate(req, mockResponse, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('attaches req.user and calls next() when JWT is valid', () => {
    const token = jwt.sign(
      { sub: 'user-123', email: 'admin@example.com', role: 'ADMIN' },
      env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const req = { headers: { authorization: `Bearer ${token}` } } as Request;
    const next = jest.fn() as NextFunction;

    authenticate(req, mockResponse, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({
      id: 'user-123',
      email: 'admin@example.com',
      role: 'ADMIN'
    });
  });

  it('calls next with ForbiddenError when user lacks required role', () => {
    const req = {
      user: { id: 'user-1', email: 'user@example.com', role: 'USER' }
    } as Request;
    const next = jest.fn() as NextFunction;

    authorize('ADMIN')(req, mockResponse, next);

    expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });

  it('calls next() when user has required role', () => {
    const req = {
      user: { id: 'admin-1', email: 'admin@example.com', role: 'ADMIN' }
    } as Request;
    const next = jest.fn() as NextFunction;

    authorize('ADMIN')(req, mockResponse, next);

    expect(next).toHaveBeenCalledWith();
  });
});
