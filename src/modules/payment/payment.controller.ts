import { Request, Response, NextFunction } from "express";
import * as paymentService from "./payment.service";
import { success } from "../../utils/ApiResponse";

export const createPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await paymentService.createPaymentSession(req.user!.userId, req.body);
    success(res, result, "Payment session created");
  } catch (err) {
    next(err);
  }
};

// Hit directly by the browser after SSLCommerz redirects post-payment (POST, form-encoded)
export const handleSuccess = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await paymentService.confirmPayment(req.body.val_id);
    success(res, payment, "Payment confirmed successfully");
  } catch (err) {
    next(err);
  }
};

export const handleFail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await paymentService.markPaymentFailed(req.body.tran_id);
    success(res, null, "Payment failed", 200);
  } catch (err) {
    next(err);
  }
};

export const handleCancel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await paymentService.markPaymentFailed(req.body.tran_id);
    success(res, null, "Payment cancelled", 200);
  } catch (err) {
    next(err);
  }
};

// IPN = server-to-server notification SSLCommerz sends independently of the browser redirect.
// Same confirmation logic — acts as a backup in case the browser redirect never completes.
export const handleIPN = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await paymentService.confirmPayment(req.body.val_id);
    res.status(200).send("IPN received");
  } catch (err) {
    next(err);
  }
};

// Manual confirm endpoint matching your assignment's documented API shape —
// useful for testing via Postman without a real browser redirect.
export const confirmPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await paymentService.confirmPayment(req.body.val_id);
    success(res, payment, "Payment confirmed");
  } catch (err) {
    next(err);
  }
};

export const getMyPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payments = await paymentService.getMyPayments(req.user!.userId, req.user!.role);
    success(res, payments, "Payments fetched");
  } catch (err) {
    next(err);
  }
};

export const getPaymentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await paymentService.getPaymentById(
      req.params.id as string,
      req.user!.userId,
      req.user!.role
    );
    success(res, payment, "Payment fetched");
  } catch (err) {
    next(err);
  }
};