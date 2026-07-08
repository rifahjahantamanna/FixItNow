import { z } from "zod";

export const createPaymentSchema = z.object({
  bookingId: z.string().uuid("Invalid booking ID"),
});

export const confirmPaymentSchema = z.object({
  val_id: z.string().min(1, "val_id is required"),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type ConfirmPaymentInput = z.infer<typeof confirmPaymentSchema>;