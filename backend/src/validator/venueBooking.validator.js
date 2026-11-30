import { z } from "zod";
const strictDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const createVenueBookingSchema = z.object({
  customerName: z.string().min(3, "Name must be at least 3 characters").trim(),
  phone: z.string().min(9, "Phone number must be valid").trim(),
  email: z
    .string()
    .email("Invalid email format")
    .optional()
    .nullable()
    .or(z.literal("")),
  venueId: z.number().int().positive("Invalid venue ID"),
  eventType: z.string().min(2, "Event type is required").trim(),
  eventDate: z.string().refine((date) => {
    if (!strictDateRegex.test(date)) return false;
    const d = new Date(date);
    return !isNaN(d.getTime());
  }, "Event date must be a valid YYYY-MM-DD date"),
  paymentMethod: z.string().min(1, "Payment method is required"),
  paymentReference: z.string().optional().nullable(),
  status: z.enum(["PENDING", "CONFIRMED", "pending", "confirmed"]).optional(),
});
