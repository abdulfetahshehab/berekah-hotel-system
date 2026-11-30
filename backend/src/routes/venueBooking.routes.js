
import {Router} from "express"
import {auth, permission} from "../middlewares/auth.middleware.js"
import { createVenueBooking, listVenueBookings, updateVenueBookingStatus } from "../controllers/venueBooking.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createVenueBookingSchema } from "../validator/venueBooking.validator.js";

const router = Router();

router.get("/", auth, permission("ADMIN", "RECEPTIONIST"), listVenueBookings);
router.post("/", validate(createVenueBookingSchema), createVenueBooking);
router.patch("/:id/status", auth, permission("ADMIN", "RECEPTIONIST"), updateVenueBookingStatus);


export default router