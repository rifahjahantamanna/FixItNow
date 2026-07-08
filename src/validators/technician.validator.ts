import { z } from "zod";

export const updateProfileSchema = z.object({
  bio: z.string().max(1000).optional(),
  skills: z.array(z.string()).optional(),
  experience: z.coerce.number().int().nonnegative().optional(),
  hourlyRate: z.coerce.number().positive().optional(),
});

export const createAvailabilitySchema = z.object({
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
}).refine((data) => data.endTime > data.startTime, {
  message: "endTime must be after startTime",
  path: ["endTime"],
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(["ACCEPTED", "DECLINED", "IN_PROGRESS", "COMPLETED"]),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateAvailabilityInput = z.infer<typeof createAvailabilitySchema>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;