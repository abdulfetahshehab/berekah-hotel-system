
//Defines the three auth endpoints and wires them to the controller + middleware:

import { Router } from 'express';
import { login, logout, me } from '../controllers/auth.controller.js';
import { auth } from '../middlewares/auth.middleware.js';
import { loginLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();

router.post('/login', loginLimiter, login);
router.get('/me', auth, me);

router.post('/logout', logout);

export default router;
