import { Router } from 'express';
import { getCourseByOrganizerIdController } from '../controllers/organizer/getCourseByOrganizerController';
import { requireAuth } from '../middleware/requireAuth';
import { requireOrganizer } from '../middleware/requireOrganizer';

const router = Router();

router.get('/courses', requireAuth, requireOrganizer, getCourseByOrganizerIdController);

export default router;