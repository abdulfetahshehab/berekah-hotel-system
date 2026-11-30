import {Router} from "express"
import {auth, permission} from "../middlewares/auth.middleware.js"
import { factoryReset, getPublicSettings, getSettings, updateSettings } from "../controllers/settings.controller.js";
const router = Router();
router.get("/", auth, permission("ADMIN"), getSettings);
router.patch("/", auth, permission("ADMIN"), updateSettings);
router.get("/public", getPublicSettings);
router.post("/reset", auth, permission("ADMIN"), factoryReset);

export default router;