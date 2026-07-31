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

// Hit directly by the browser after SSLCommerz redirects post-payment (POST, form-encoded).
// We confirm the payment server-side, then redirect the browser to a frontend page.
export const handleSuccess = async (req: Request, res: Response, next: NextFunction) => {
  console.log("FRONTEND_URL is:", process.env.FRONTEND_URL); // temporary debug line
  try {
    const payment = await paymentService.confirmPayment(req.body.val_id);
    res.redirect(
      `${process.env.FRONTEND_URL}/payment/success?bookingId=${payment.bookingId}`
    );
  } catch (err) {
    res.redirect(`${process.env.FRONTEND_URL}/payment/fail`);
  }
};

export const handleFail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await paymentService.markPaymentFailed(req.body.tran_id);
  } catch (err) {
    // even if this fails, still send the user to the fail page
  }
  res.redirect(`${process.env.FRONTEND_URL}/payment/fail`);
};

export const handleCancel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await paymentService.markPaymentFailed(req.body.tran_id);
  } catch (err) {
    // even if this fails, still send the user to the cancel page
  }
  res.redirect(`${process.env.FRONTEND_URL}/payment/cancel`);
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