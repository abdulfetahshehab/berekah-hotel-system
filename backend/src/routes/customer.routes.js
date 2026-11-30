import {Router} from "express"
import { auth, permission } from "../middlewares/auth.middleware.js";
import { createCustomer, listCustomer, updateCustomerStatus } from "../controllers/customer.controller.js";

const router = Router();
router.get("/", auth, permission("ADMIN", "CHIEF", "RECEPTIONIST"), listCustomer);
router.post("/", auth, permission("ADMIN", "CHIEF", "RECEPTIONIST"), createCustomer);
router.patch("/:id/status", auth, permission("ADMIN", "CHIEF", "RECEPTIONIST"), updateCustomerStatus);

export default router;