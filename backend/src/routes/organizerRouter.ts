import { Router } from 'express';
import { getCourseByOrganizerIdController } from '../controllers/organizer/getCourseByOrganizerController';
import { requireAuth } from '../middleware/requireAuth';
import { requireOrganizer } from '../middleware/requireOrganizer';
import { getCourseByOrganizerAndCourseController } from '../controllers/organizer/getCourseByOrganizerAndCourseController';
import { createCourseController } from '../controllers/organizer/createCourseController';
import { editCourseStatusController } from '../controllers/organizer/editCourseStatusController';
import { deleteCourseController } from '../controllers/organizer/deleteCourseController';
import { editRegistrationController } from '../controllers/organizer/editRegistrationAttendanceStatusController';
import { getRegistrationController } from '../controllers/organizer/getRegistrationByCourseIdController';

const router = Router();

// requireの順番重要
router.get('/courses', requireAuth, requireOrganizer, getCourseByOrganizerIdController);
router.get('/courses/:id', requireAuth, requireOrganizer, getCourseByOrganizerAndCourseController);
router.post('/courses', requireAuth, requireOrganizer, createCourseController);
router.post('/courses/:id/publish', requireAuth, requireOrganizer, editCourseStatusController);
router.delete('/courses/:id', requireAuth, requireOrganizer, deleteCourseController);
router.patch('/courses/:courseId/registrations/:registrationId/attendanceStatus', requireAuth, requireOrganizer, editRegistrationController);
router.get('/courses/:id/registrations', requireAuth, requireOrganizer, getRegistrationController);

export default router;