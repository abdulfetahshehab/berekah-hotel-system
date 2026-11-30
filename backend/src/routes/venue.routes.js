import { Router } from "express";
import { auth, permission } from "../middlewares/auth.middleware.js";
import { checkVenueAvailability, createVenue, deleteVenue, listVenues, updateVenue, updateVenueStatus } from "../controllers/venue.controller.js";


const router = Router();

router.get("/", listVenues);
router.post("/", auth, permission("ADMIN", "RECEPTIONIST"), createVenue)
router.patch("/:id", auth, permission("ADMIN", "RECEPTIONIST"), updateVenue);
router.patch("/:id/status", auth, permission("ADMIN", "RECEPTIONIST"), updateVenueStatus);
router.delete("/:id", auth, permission("ADMIN", "RECEPTIONIST"), deleteVenue);
router.get("/check-availability", checkVenueAvailability)
export default router;