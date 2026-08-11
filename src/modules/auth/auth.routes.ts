import { Router } from "express";
import * as authController from "./auth.controller";
import { validate } from "../../middlewares/validate";
import { protect } from "../../middlewares/auth";
import { registerSchema, loginSchema, updateMeSchema } from "../../validators/auth.validator";

const router = Router();

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", protect, authController.me);
router.put("/me", protect, validate(updateMeSchema), authController.updateMe);

export default router;