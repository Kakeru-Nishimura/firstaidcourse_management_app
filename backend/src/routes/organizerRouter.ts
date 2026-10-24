import { Router } from 'express';
import { getCourseByOrganizerIdController } from '../controllers/organizer/getCourseByOrganizerController';
import { requireAuth } from '../middleware/requireAuth';
import { requireOrganizer } from '../middleware/requireOrganizer';
import { getCourseByOrganizerAndCourseController } from '../controllers/organizer/getCourseByOrganizerAndCourseController';

const router = Router();

// requireの順番重要
router.get('/courses', requireAuth, requireOrganizer, getCourseByOrganizerIdController);
router.get('/courses/:id', requireAuth, requireOrganizer, getCourseByOrganizerAndCourseController);

export default router;