import { Router } from 'express';
import { getCourseController } from '../controllers/course/getCourseController';

const router = Router();

router.get('/', getCourseController);

export default router;