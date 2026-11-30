import { Router } from "express";

import { auth, permission } from "../middlewares/auth.middleware.js"
import { getReportSummary } from "../controllers/report.controller.js";

const router = Router();

router.get("/", auth, permission("ADMIN"), getReportSummary );


export default router;