import { Router } from "express";
import * as paymentController from "./payment.controller";
import { protect, authorize } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import { createPaymentSchema, confirmPaymentSchema } from "../../validators/payment.validator";

const router = Router();

// Public callback routes — SSLCommerz's servers/browser redirect hit these directly,
// so they can't carry your app's JWT. No `protect` here by design.
router.post("/success", paymentController.handleSuccess);
router.post("/fail", paymentController.handleFail);
router.post("/cancel", paymentController.handleCancel);
router.post("/ipn", paymentController.handleIPN);

// Authenticated routes
router.post("/create", protect, authorize("CUSTOMER"), validate(createPaymentSchema), paymentController.createPayment);
router.post("/confirm", protect, authorize("CUSTOMER"), validate(confirmPaymentSchema), paymentController.confirmPayment);
router.get("/", protect, paymentController.getMyPayments);
router.get("/:id", protect, paymentController.getPaymentById);

export default router;