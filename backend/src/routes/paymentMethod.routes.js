
import { Router } from "express";
import { createPaymentMethod, listAllPaymentMethods, listPaymentMethods, updatePaymentMethodStatus } from "../controllers/paymentMethod.controller.js";
import { auth, permission } from "../middlewares/auth.middleware.js";

const router = Router();
router.get("/", listPaymentMethods);
router.post("/", auth, permission("ADMIN"), createPaymentMethod);
router.patch("/:id/status", auth, permission("ADMIN"), updatePaymentMethodStatus);
router.get("/admin", auth, permission("ADMIN"), listAllPaymentMethods);


export default router;

