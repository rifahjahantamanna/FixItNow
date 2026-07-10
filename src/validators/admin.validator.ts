import { z } from "zod";

export const updateUserStatusSchema = z.object({
  isBanned: z.boolean(),
});

export const createCategorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters"),
  description: z.string().max(500).optional(),
});

export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;