import {Router} from "express"
import { adminCreateBooking, createRoomBooking, listBookings, updateBookingStatus } from "../controllers/roomBooking.controller.js";
import {auth, permission } from "../middlewares/auth.middleware.js"
import { validate } from "../middlewares/validate.middleware.js";
import { createRoomBookingSchema , adminCreateRoomBookingSchema} from "../validator/roomBooking.validator.js";

const router = Router();

router.post("/", validate(createRoomBookingSchema), createRoomBooking);
router.get("/", auth, permission("ADMIN", "RECEPTIONIST"), listBookings);
router.patch("/:id/status", auth, permission("ADMIN", "RECEPTIONIST"), updateBookingStatus);
router.post("/admin", auth, permission("ADMIN", "RECEPTIONIST"), validate(adminCreateRoomBookingSchema), adminCreateBooking);
export default router;