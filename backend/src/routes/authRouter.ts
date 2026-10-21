import { Router } from 'express';
import { loginUserController } from '../controllers/auth/authLoginController';
import { registerController } from '../controllers/auth/authRegisterController';
import { requireAuth } from '../middleware/requireAuth';
import { meController } from '../controllers/auth/authMeController';

const router = Router();

router.post('/login', loginUserController);
router.post('/register', registerController);
router.get('/me', requireAuth, meController);

export default router;