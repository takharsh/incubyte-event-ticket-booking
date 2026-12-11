import { Role } from '@prisma/client';
import { Router } from 'express';
import { getAdminStatsHandler } from '../controllers/bookingController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/stats', authenticate, authorize(Role.ADMIN), getAdminStatsHandler);

export default router;
