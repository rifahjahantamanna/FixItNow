import { Router } from "express";
import * as technicianController from "./technician.controller";
import { protect, authorize } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import {
  updateProfileSchema,
  createAvailabilitySchema,
  updateBookingStatusSchema,
} from "../../validators/technician.validator";

const router = Router();

router.use(protect, authorize("TECHNICIAN")); // every route here requires a logged-in technician
router.get("/profile", technicianController.getMyProfile);
router.put("/profile", validate(updateProfileSchema), technicianController.updateProfile);
router.post("/availability", validate(createAvailabilitySchema), technicianController.addAvailability);
router.get("/availability", technicianController.getMyAvailability);
router.patch("/bookings/:id", validate(updateBookingStatusSchema), technicianController.updateBookingStatus);

export default router;