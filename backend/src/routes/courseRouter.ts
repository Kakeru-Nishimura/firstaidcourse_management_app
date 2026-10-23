import { Router } from 'express';
import { getCourseController } from '../controllers/course/getCourseController';
import { getCourseByIdController } from '../controllers/course/getCourseByIdController';

const router = Router();

router.get('/', getCourseController);
router.get('/:id', getCourseByIdController);

export default router;