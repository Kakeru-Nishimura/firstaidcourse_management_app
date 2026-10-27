import { Router } from 'express';
import { getCourseController } from '../controllers/course/getCourseController';
import { getCourseByIdController } from '../controllers/course/getCourseByIdController';
import { requireAuth } from '../middleware/requireAuth';
import { createRegistrationController } from '../controllers/course/createRegistrationByCourseIdController';

const router = Router();

router.get('/', getCourseController);
router.get('/:id', getCourseByIdController);
router.post('/:id/registrations', requireAuth, createRegistrationController);

export default router;