import { z } from "zod";

// Query params come in as strings, so we coerce numeric ones
export const getServicesQuerySchema = z.object({
  categoryId: z.string().uuid().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  search: z.string().optional(), // matches title/description
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(10),
});

export const getTechniciansQuerySchema = z.object({
  skill: z.string().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(10),
});

export type GetServicesQuery = z.infer<typeof getServicesQuerySchema>;
export type GetTechniciansQuery = z.infer<typeof getTechniciansQuerySchema>;