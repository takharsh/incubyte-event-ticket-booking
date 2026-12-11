import { Role } from '@prisma/client';
import { Router } from 'express';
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

export default router;
