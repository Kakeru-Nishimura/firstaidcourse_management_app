import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import { getRegistrationByMeController } from '../controllers/me/getRegistrationByMeController';
import { editStatusController } from '../controllers/me/editRegistrationStatusController';

const router = Router();

router.get('/registrations', requireAuth, getRegistrationByMeController);
router.patch('/registrations/:id/cancel', requireAuth, editStatusController);

export default router;