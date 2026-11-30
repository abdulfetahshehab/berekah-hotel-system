import { Router } from "express";
import { auth, permission } from "../middlewares/auth.middleware.js";
import {
  listRooms,
  createRoom,
  updateRoom,
  updateRoomStatus,
  deleteRoom,
  checkRoomAvailability,
} from "../controllers/room.Controller.js";

const router = Router();

router.get("/", listRooms);

router.post("/", auth, permission("ADMIN", "RECEPTIONIST"), createRoom);
router.patch("/:id", auth, permission("ADMIN", "RECEPTIONIST"), updateRoom);
router.patch(
  "/:id/status",
  auth,
  permission("ADMIN", "RECEPTIONIST"),
  updateRoomStatus,
);
router.delete("/:id", auth, permission("ADMIN", "RECEPTIONIST"), deleteRoom);
router.get("/check-availability" , checkRoomAvailability);
export default router;
 