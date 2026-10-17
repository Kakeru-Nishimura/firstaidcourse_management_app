import { Router } from 'express';
import { getCourseController } from '../controllers/getCourseController';

const router = Router();

router.get('/courses', getCourseController);

export default router;