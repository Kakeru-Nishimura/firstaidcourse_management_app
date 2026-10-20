import { Router } from 'express';
import { loginUserController } from '../controllers/auth/authLoginController';
import { registerController } from '../controllers/auth/authRegisterController';

const router = Router();

router.post('/login', loginUserController);
router.post('/register', registerController);

export default router;