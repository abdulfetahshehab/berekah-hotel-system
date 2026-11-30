import { Router } from "express";
import { auth, permission } from "../middlewares/auth.middleware.js";
import { createStaffSchema, updateStaffSchema } from "../validator/staff.validator.js";
import {validate} from "../middlewares/validate.middleware.js"
import { createStaff, listStaff, updateStaff, updateStaffStatus } from "../controllers/staff.controller.js";

const router = Router();

router.get("/", auth, permission("ADMIN"), listStaff)
router.post("/", auth, permission("ADMIN"),validate(createStaffSchema), createStaff)
router.patch("/:id", auth, permission("ADMIN"), validate(updateStaffSchema), updateStaff)
router.patch("/:id/status", auth, permission("ADMIN"), updateStaffStatus)


export default router;