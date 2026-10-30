import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import { getRegistrationByMeController } from '../controllers/me/getRegistrationByMeController';

const router = Router();

router.get('/registrations', requireAuth, getRegistrationByMeController);

export default router;