import { Request, Response } from 'express';
import {
  addEventSeats,
  bookEventTickets,
  cancelBooking,
  getAdminStats,
  getUserBookings
} from '../services/bookingService';
import { UnauthorizedError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const bookTicketsHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  const booking = await bookEventTickets(req.user.id, String(req.params.id), req.body.tickets);
  res.status(201).json({
    success: true,
    data: { booking }
  });
});

export const addSeatsHandler = asyncHandler(async (req: Request, res: Response) => {
  const event = await addEventSeats(String(req.params.id), req.body.seats);
  res.status(200).json({
    success: true,
    data: { event }
  });
});

export const getMyBookingsHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  const bookings = await getUserBookings(req.user.id);
  res.status(200).json({
    success: true,
    data: { bookings }
  });
});

export const cancelBookingHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  const booking = await cancelBooking(req.user.id, String(req.params.id));
  res.status(200).json({
    success: true,
    data: { booking }
  });
});

export const getAdminStatsHandler = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await getAdminStats();
  res.status(200).json({
    success: true,
    data: { stats }
  });
});
