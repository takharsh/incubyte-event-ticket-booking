import { Request, Response } from 'express';
import {
  createEvent,
  deleteEvent,
  getEventById,
  listEvents,
  searchEvents,
  updateEvent
} from '../services/eventService';
import { asyncHandler } from '../utils/asyncHandler';
import { SearchEventsQuery } from '../validators/eventValidator';

export const createEventHandler = asyncHandler(async (req: Request, res: Response) => {
  const event = await createEvent(req.body);
  res.status(201).json({
    success: true,
    data: { event }
  });
});

export const listEventsHandler = asyncHandler(async (req: Request, res: Response) => {
  const includePast = req.query.includePast === 'true';
  const events = await listEvents(includePast);
  res.status(200).json({
    success: true,
    data: { events }
  });
});

export const searchEventsHandler = asyncHandler(async (req: Request, res: Response) => {
  const events = await searchEvents(req.query as unknown as SearchEventsQuery);
  res.status(200).json({
    success: true,
    data: { events }
  });
});

export const getEventHandler = asyncHandler(async (req: Request, res: Response) => {
  const event = await getEventById(String(req.params.id));
  res.status(200).json({
    success: true,
    data: { event }
  });
});

export const updateEventHandler = asyncHandler(async (req: Request, res: Response) => {
  const event = await updateEvent(String(req.params.id), req.body);
  res.status(200).json({
    success: true,
    data: { event }
  });
});

export const deleteEventHandler = asyncHandler(async (req: Request, res: Response) => {
  await deleteEvent(String(req.params.id));
  res.status(200).json({
    success: true,
    data: { message: 'Event deleted successfully' }
  });
});
