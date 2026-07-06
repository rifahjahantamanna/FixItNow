import { Request, Response } from "express";
import { error } from "../utils/ApiResponse";

export const notFound = (req: Request, res: Response) => {
  error(res, 404, `Route not found: ${req.originalUrl}`);
};