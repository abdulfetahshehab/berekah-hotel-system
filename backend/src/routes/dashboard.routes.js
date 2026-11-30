import { Router} from "express"
import { getDashboardData, getNotificationCount } from "../controllers/dashboard.controller.js";
import {auth, permission} from "../middlewares/auth.middleware.js"

const router = Router();

router.get("/", auth,  permission("ADMIN","RECEPTIONIST"), getDashboardData)
router.get("/notifications", auth , permission("ADMIN","RECEPTIONIST"), getNotificationCount);

export default router;