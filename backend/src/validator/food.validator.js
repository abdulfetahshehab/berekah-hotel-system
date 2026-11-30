import { z } from "zod";

// 1. Schema for creating a new food item
export const createFoodSchema = z.object({
  newFoodName: z
    .string()
    .min(3, "Food name must be at least 3 characters")
    .trim(),
  newFoodCategory: z.string().min(1, "Category is required").trim(),
  newFoodPrice: z.number().positive("Price must be a positive number"),
  newFoodDescription: z.string().optional().nullable(),
  newFoodimage: z.string().optional().nullable(),
  newFoodAvailability: z
    .enum(["available", "unavailable", "AVAILABLE", "UNAVAILABLE"])
    .optional(),
});

// 2. Schema for updating an existing food item
export const updateFoodSchema = z.object({
  name: z
    .string()
    .min(3, "Food name must be at least 3 characters")
    .trim()
    .optional(),
  category: z.string().min(1).trim().optional(),
  price: z.number().positive("Price must be a positive number").optional(),
  description: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  status: z
    .enum(["AVAILABLE", "UNAVAILABLE", "available", "unavailable"])
    .optional(),
});

