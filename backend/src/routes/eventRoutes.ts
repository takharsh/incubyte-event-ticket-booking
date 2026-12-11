import { Role } from '@prisma/client';
import { Router } from 'express';
import { addSeatsHandler, bookTicketsHandler } from '../controllers/bookingController';
import {
  createEventHandler,
  deleteEventHandler,
  getEventHandler,
  listEventsHandler,
  searchEventsHandler,
  updateEventHandler
} from '../controllers/eventController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { addSeatsSchema, bookTicketsSchema } from '../validators/bookingValidator';
import {
  createEventSchema,
  eventIdParamSchema,
  searchEventsQuerySchema,
  updateEventSchema
} from '../validators/eventValidator';

const router = Router();

router.get('/', listEventsHandler);
router.get('/search', validate({ query: searchEventsQuerySchema }), searchEventsHandler);
router.get('/:id', validate({ params: eventIdParamSchema }), getEventHandler);

router.post(
  '/',
  authenticate,
  authorize(Role.ADMIN),
  validate({ body: createEventSchema }),
  createEventHandler
);

router.put(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validate({ params: eventIdParamSchema, body: updateEventSchema }),
  updateEventHandler
);

router.delete(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validate({ params: eventIdParamSchema }),
  deleteEventHandler
);

router.post(
  '/:id/book',
  authenticate,
  validate({ params: eventIdParamSchema, body: bookTicketsSchema }),
  bookTicketsHandler
);

router.post(
  '/:id/add-seats',
  authenticate,
  authorize(Role.ADMIN),
  validate({ params: eventIdParamSchema, body: addSeatsSchema }),
  addSeatsHandler
);

export default router;
