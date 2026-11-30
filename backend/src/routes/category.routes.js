

import { Router } from 'express';
import { listCategories, createCategory } from '../controllers/category.controller.js';
import { auth, permission } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', listCategories);

router.post('/', auth, permission('ADMIN', 'CHIEF'), createCategory);

export default router;
