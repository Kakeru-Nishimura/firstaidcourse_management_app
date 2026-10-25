import { Router } from 'express';
import { getCourseByOrganizerIdController } from '../controllers/organizer/getCourseByOrganizerController';
import { requireAuth } from '../middleware/requireAuth';
import { requireOrganizer } from '../middleware/requireOrganizer';
import { getCourseByOrganizerAndCourseController } from '../controllers/organizer/getCourseByOrganizerAndCourseController';
import { createCourseController } from '../controllers/organizer/createCourseController';
import { editCourseStatusController } from '../controllers/organizer/editCourseStatusController';
import { deleteCourseController } from '../controllers/organizer/deleteCourseController';

const router = Router();

// requireの順番重要
router.get('/courses', requireAuth, requireOrganizer, getCourseByOrganizerIdController);
router.get('/courses/:id', requireAuth, requireOrganizer, getCourseByOrganizerAndCourseController);
router.post('/courses', requireAuth, requireOrganizer, createCourseController);
router.post('/courses/:id/publish', requireAuth, requireOrganizer, editCourseStatusController);
router.delete('/courses/:id', requireAuth, requireOrganizer, deleteCourseController);

export default router;