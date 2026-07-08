import { prisma } from "../../lib/prisma";
import { sslcz } from "../../lib/sslcommerz";
import { ApiError } from "../../utils/ApiError";
import { CreatePaymentInput } from "../../validators/payment.validator";

export const createPaymentSession = async (customerId: string, input: CreatePaymentInput) => {
  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    include: { service: true, customer: true, payment: true },
  });

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (booking.customerId !== customerId) {
    throw new ApiError(403, "You do not have access to this booking");
  }

  // Only allow payment on a booking the technician has already accepted
  if (booking.status !== "ACCEPTED") {
    throw new ApiError(400, `Cannot pay for a booking with status ${booking.status}`);
  }

  // If a payment already succeeded, don't allow paying again
  if (booking.payment && booking.payment.status === "COMPLETED") {
    throw new ApiError(400, "This booking has already been paid for");
  }

  const tran_id = `TXN_${booking.id}_${Date.now()}`;

  // Create or update the payment row to PENDING with a fresh transaction id
  const payment = await prisma.payment.upsert({
    where: { bookingId: booking.id },
    update: { transactionId: tran_id, status: "PENDING", amount: booking.service.price },
    create: {
      bookingId: booking.id,
      transactionId: tran_id,
      amount: booking.service.price,
      status: "PENDING",
    },
  });

  const sessionData = {
    total_amount: Number(booking.service.price),
    currency: "BDT",
    tran_id,
    success_url: `${process.env.BACKEND_URL}/api/payments/success`,
    fail_url: `${process.env.BACKEND_URL}/api/payments/fail`,
    cancel_url: `${process.env.BACKEND_URL}/api/payments/cancel`,
    ipn_url: `${process.env.BACKEND_URL}/api/payments/ipn`,
    shipping_method: "NO",
    product_name: booking.service.title,
    product_category: "Home Service",
    product_profile: "general",
    cus_name: booking.customer.name,
    cus_email: booking.customer.email,
    cus_add1: "N/A",
    cus_city: "Dhaka",
    cus_postcode: "1000",
    cus_country: "Bangladesh",
    cus_phone: "01700000000",
  };

  const gatewayResponse = await sslcz.init(sessionData);

  if (gatewayResponse.status !== "SUCCESS") {
    throw new ApiError(502, "Failed to initiate payment session", gatewayResponse.failedreason);
  }

  return {
    paymentId: payment.id,
    gatewayUrl: gatewayResponse.GatewayPageURL, // frontend/Postman opens this URL to pay
  };
};

// Called when SSLCommerz redirects back after a successful payment attempt.
// We re-verify with SSLCommerz directly rather than trusting the redirect blindly —
// redirects can be spoofed, so val_id must be checked server-to-server.
export const confirmPayment = async (val_id: string) => {
  const validation = await sslcz.validate({ val_id });

  if (validation.status !== "VALID" && validation.status !== "VALIDATED") {
    throw new ApiError(400, "Payment validation failed", validation);
  }

  const tran_id = validation.tran_id as string;

  const payment = await prisma.payment.findUnique({ where: { transactionId: tran_id } });
  if (!payment) {
    throw new ApiError(404, "Payment record not found for this transaction");
  }

  // Update payment + booking together, atomically
  const [updatedPayment] = await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "COMPLETED",
        method: validation.card_type ?? "unknown",
        paidAt: new Date(),
      },
    }),
    prisma.booking.update({
      where: { id: payment.bookingId },
      data: { status: "PAID" },
    }),
  ]);

  return updatedPayment;
};

export const markPaymentFailed = async (tran_id: string) => {
  const payment = await prisma.payment.findUnique({ where: { transactionId: tran_id } });
  if (payment) {
    await prisma.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
  }
};

export const getMyPayments = async (userId: string, role: string) => {
  const bookingFilter = role === "TECHNICIAN" ? { technicianId: userId } : { customerId: userId };

  return prisma.payment.findMany({
    where: { booking: bookingFilter },
    include: { booking: { include: { service: true } } },
    orderBy: { createdAt: "desc" },
  });
};

export const getPaymentById = async (paymentId: string, userId: string, role: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { booking: true },
  });

  if (!payment) {
    throw new ApiError(404, "Payment not found");
  }

  const isOwner =
    payment.booking.customerId === userId || payment.booking.technicianId === userId;
  if (!isOwner && role !== "ADMIN") {
    throw new ApiError(403, "You do not have access to this payment");
  }

  return payment;
};