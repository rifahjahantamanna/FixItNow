import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { ApiError } from "../utils/ApiError";

// Extend Express's Request type with a dedicated field for validated queries
declare global {
  namespace Express {
    interface Request {
      validatedQuery?: any;
    }
  }
}

export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(new ApiError(400, "Invalid query parameters", formattedErrors));
    }

    req.validatedQuery = result.data; // attach instead of overwriting req.query
    next();
  };
};