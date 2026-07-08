import { z } from "zod";

export const createBookingSchema = z.object({
  serviceId: z.string().uuid("Invalid service ID"),
  scheduledAt: z.coerce.date({ errorMap: () => ({ message: "Invalid date" }) }),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;