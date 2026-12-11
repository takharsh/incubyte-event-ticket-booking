import { Router } from 'express';
import { cancelBookingHandler, getMyBookingsHandler } from '../controllers/bookingController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { bookingIdParamSchema } from '../validators/bookingValidator';

const router = Router();

router.get('/me', authenticate, getMyBookingsHandler);
router.post(
  '/:id/cancel',
  authenticate,
  validate({ params: bookingIdParamSchema }),
  cancelBookingHandler
);

export default router;
