import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { error } from "../utils/ApiResponse";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof ApiError) {
    return error(res, err.statusCode, err.message, err.errorDetails);
  }

  console.error(err); // temporary — replace with a real logger later
  return error(res, 500, "Internal Server Error", err.message);
};