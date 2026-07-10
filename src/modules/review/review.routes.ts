import { Router } from "express";
import * as reviewController from "./review.controller";
import { protect, authorize } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import { createReviewSchema } from "../../validators/review.validator";

const router = Router();

router.post("/", protect, authorize("CUSTOMER"), validate(createReviewSchema), reviewController.createReview);

export default router;