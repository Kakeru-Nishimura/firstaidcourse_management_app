import { Router } from 'express';
import { loginUserController } from '../controllers/auth/authLoginController';

const router = Router();

router.post('/login', loginUserController);

export default router;