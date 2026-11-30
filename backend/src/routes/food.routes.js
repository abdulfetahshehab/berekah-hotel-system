

import { Router } from "express";
import { auth, permission } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createFoodSchema, updateFoodSchema } from "../validator/food.validator.js";
import { listFoods, createFood, updateFood, softDeleteFood, toggleFoodStatus } from "../controllers/food.controller.js";

const router = Router();

router.post("/",auth , permission("ADMIN", "CHIEF"), validate(createFoodSchema) ,createFood );
router.get("/", listFoods);
router.patch("/:id", auth , permission("ADMIN", "CHIEF"), validate(updateFoodSchema),  updateFood);
router.patch("/:id/toggle" , auth, permission("ADMIN", "CHIEF"), toggleFoodStatus)
router.delete("/:id", auth , permission("ADMIN", "CHIEF"), softDeleteFood)

export default router;