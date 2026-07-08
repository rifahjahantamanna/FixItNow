import { Router } from "express";
import * as bookingController from "./booking.controller";
import { protect, authorize } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import { createBookingSchema } from "../../validators/booking.validator";

const router = Router();

router.use(protect); // every route below requires login

router.post("/", authorize("CUSTOMER"), validate(createBookingSchema), bookingController.createBooking);
router.get("/", bookingController.getMyBookings); // both customer and technician can view their own
router.get("/:id", bookingController.getBookingById);

export default router;