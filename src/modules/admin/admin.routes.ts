import { Router } from "express";
import * as adminController from "./admin.controller";
import { protect, authorize } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import { updateUserStatusSchema, createCategorySchema } from "../../validators/admin.validator";

const router = Router();

router.use(protect, authorize("ADMIN")); // every route below requires a logged-in admin

router.get("/users", adminController.getAllUsers);
router.patch("/users/:id", validate(updateUserStatusSchema), adminController.updateUserStatus);
router.get("/bookings", adminController.getAllBookings);
router.get("/categories", adminController.getAllCategories);
router.post("/categories", validate(createCategorySchema), adminController.createCategory);
router.delete("/categories/:id", adminController.deleteCategory);
export default router;