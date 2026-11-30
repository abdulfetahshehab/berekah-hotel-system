import { Router } from "express";
import { createOrder, listOrders, updateOrderStatus } from "../controllers/order.controller.js";
import { auth, permission } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createOrderSchema } from "../validator/order.validator.js";

const router = Router();

router.post("/",validate(createOrderSchema), createOrder);
router.get("/", auth, permission("ADMIN", "CHIEF","RECEPTIONIST"), listOrders );
router.patch("/:id/status", auth, permission("ADMIN", "CHIEF", "RECEPTIONIST"), updateOrderStatus);

export default router;
