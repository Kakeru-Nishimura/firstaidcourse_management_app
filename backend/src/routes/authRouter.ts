import { Router } from 'express';
import { loginUserController } from '../controllers/authLoginController';

const router = Router();

router.post('/login', loginUserController);

export default router;