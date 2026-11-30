import { z } from "zod";

// ✅ 1. Validator for items inside the cart
const orderItemSchema = z.object({
  foodId: z.number().int().positive("Invalid food ID"),
  quantity: z.number().int().positive("Quantity must be at least 1"),
});

// ✅ 2. Validator for the main Order
export const createOrderSchema = z
  .object({
    customerName: z
      .string()
      .min(3, "Name must be at least 3 characters")
      .trim(),
    phone: z.string().min(10, "Phone number must be at least 10 digits").trim(),

    orderType: z.enum([
      "delivery",
      "pickup",
      "dine-in",
      "DELIVERY",
      "PICKUP",
      "DINE_IN",
    ]),

    address: z.string().optional().nullable(),
    deliveryDistance: z.string().optional().nullable(),
    deliveryFee: z
      .number()
      .nonnegative("Delivery fee cannot be negative")
      .optional()
      .default(0),
    tableRoom: z.string().optional().nullable(),

    payment: z.object({
      method: z.string().min(1, "Payment method is required"),
      reference: z.string().optional().nullable(),
    }),

    notes: z.string().optional().nullable(),

    // Cart Items
    items: z.array(orderItemSchema).min(1, "Cart cannot be empty"),

    // Totals (Note: Backend will recalculate these for security, but we validate the format)
    subtotal: z.number().nonnegative(),
    total: z.number().nonnegative(),
  })
  .refine(
    (data) => {
      // ✅ Custom rule: If order is delivery, address must be provided
      if (
        data.orderType.toLowerCase() === "delivery" &&
        (!data.address || data.address.trim() === "")
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Address is required for delivery orders",
      path: ["address"],
    },
  )
  .refine(
    (data) => {
      // ✅ Custom rule: If order is dine-in, tableRoom must be provided
      if (
        data.orderType.toLowerCase() === "dine-in" &&
        (!data.tableRoom || data.tableRoom.trim() === "")
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Table or Room number is required for dine-in orders",
      path: ["tableRoom"],
    },
  );
