import { z } from "zod";
const strictDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const createRoomBookingSchema = z
  .object({
    name: z.string().min(3, "Name must be at least 3 characters").trim(),
    phone: z.string().min(9, "Phone number must be at least 9 numbers").trim(),
    email: z
      .string()
      .email("Invalid email format")
      .optional()
      .nullable()
      .or(z.literal("")),

    selectedRoomType: z.enum([
      "DELUXE",
      "COMFORT",
      "FAMILY",
      "SINGLE",
      "DOUBLE",
      "STUDIO",
      "CONNECTING",
      "connecting",
      "studio",
      "double",
      "single",
      "deluxe",
      "comfort",
      "family",
    ]),
    checkIn: z.string().refine((date) => {
      if (!strictDateRegex.test(date)) return false;
      const d = new Date(date);
      return !isNaN(d.getTime());
    }, "Check-in must be a valid YYYY-MM-DD date"),
    checkOut: z.string().refine((date) => {
      if (!strictDateRegex.test(date)) return false;
      const d = new Date(date);
      return !isNaN(d.getTime());
    }, "Check-out must be a valid YYYY-MM-DD date"),

    // Payment details
    paymentMethod: z.string().min(1, "Payment method is required"),
    paymentReference: z.string().optional().nullable(),
  })
  .refine(
    (data) => {
      const checkInDate = new Date(data.checkIn);
      const checkOutDate = new Date(data.checkOut);
      return checkOutDate > checkInDate;
    },
    {
      message: "Check-out date must be after check-in date",
      path: ["checkOut"],
    },
  );

export const adminCreateRoomBookingSchema = z
  .object({
    customerName: z
      .string()
      .min(3, "Name must be at least 3 characters")
      .trim(),
    phone: z.string().min(9, "Phone number must be at least 9 numbers").trim(),
    email: z
      .string()
      .email("Invalid email format")
      .optional()
      .nullable()
      .or(z.literal("")),
    roomId: z.number().int().positive("Invalid room ID"),
    checkIn: z.string().refine((date) => {
      if (!strictDateRegex.test(date)) return false;
      const d = new Date(date);
      return !isNaN(d.getTime());
    }, "Check-in must be a valid YYYY-MM-DD date"),
    checkOut: z.string().refine((date) => {
      if (!strictDateRegex.test(date)) return false;
      const d = new Date(date);
      return !isNaN(d.getTime());
    }, "Check-out must be a valid YYYY-MM-DD date"),
    guestCount: z
      .number()
      .int()
      .positive("Number of guests must be at least 1"),
    notes: z.string().optional().nullable(),
    paymentMethod: z.string().min(1, "Payment method is required"),
    paymentReference: z.string().optional().nullable(),
  })
  .refine(
    (data) => {
      return new Date(data.checkOut) > new Date(data.checkIn);
    },
    {
      message: "Check-out date must be after check-in date",
      path: ["checkOut"],
    },
  );
