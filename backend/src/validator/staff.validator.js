import { z } from "zod";


export const createStaffSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").trim(),
  username: z.string().min(4, "Username must be at least 4 characters").trim(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[0-9]/, "Password must contain at least one number"), 
  role: z.enum([
    "ADMIN",
    "CHIEF",
    "RECEPTIONIST",
    "admin",
    "chief",
    "receptionist",
  ]),
  phone: z.string().min(9, "Phone number must be at least 9 digits").trim(),
  email: z
    .string()
    .email("Invalid email format (missing @)") 
    .optional()
    .nullable()
    .or(z.literal("")),
  status: z.enum(["ACTIVE", "INACTIVE", "active", "inactive"]).optional(),
});

export const updateStaffSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .trim()
    .optional(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[0-9]/, "Password must contain at least one number")
    .optional()
    .or(z.literal("")),
  role: z
    .enum(["ADMIN", "CHIEF", "RECEPTIONIST", "admin", "chief", "receptionist"])
    .optional(),
  phone: z.string().min(9).trim().optional(),
  email: z
    .string()
    .email("Invalid email format (missing @)")
    .optional()
    .nullable()
    .or(z.literal("")),
  status: z.enum(["ACTIVE", "INACTIVE", "active", "inactive"]).optional(),
});
