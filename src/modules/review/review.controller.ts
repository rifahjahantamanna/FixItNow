import { Request, Response, NextFunction } from "express";
import * as reviewService from "./review.service";
import { success } from "../../utils/ApiResponse";

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const review = await reviewService.createReview(req.user!.userId, req.body);
    success(res, review, "Review submitted", 201);
  } catch (err) {
    next(err);
  }
};