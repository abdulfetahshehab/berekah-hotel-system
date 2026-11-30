import {Router} from "express"
import {auth, permission} from "../middlewares/auth.middleware.js"
import { createMessage, listMessage, updateMessageStatus } from "../controllers/message.controller.js";
const router = Router();

router.get("/", auth, permission("ADMIN","RECEPTIONIST"), listMessage);
router.post("/", createMessage);
router.patch("/:id/status", auth, permission("ADMIN","RECEPTIONIST"), updateMessageStatus)


export default router;