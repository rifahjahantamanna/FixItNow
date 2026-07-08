import { prisma } from "../../lib/prisma";
import { ApiError } from "../../utils/ApiError";
import { CreateBookingInput } from "../../validators/booking.validator";

export const createBooking = async (customerId: string, input: CreateBookingInput) => {
  const service = await prisma.service.findUnique({
    where: { id: input.serviceId },
    include: { technicianProfile: true },
  });

  if (!service) {
    throw new ApiError(404, "Service not found");
  }

  if (input.scheduledAt < new Date()) {
    throw new ApiError(400, "Scheduled time must be in the future");
  }

  const booking = await prisma.booking.create({
    data: {
      customerId,
      technicianId: service.technicianProfile.userId,
      serviceId: service.id,
      scheduledAt: input.scheduledAt,
      status: "REQUESTED",
    },
    include: {
      service: true,
      technician: { select: { id: true, name: true } },
    },
  });

  return booking;
};

export const getMyBookings = async (userId: string, role: string) => {
  const where =
    role === "TECHNICIAN" ? { technicianId: userId } : { customerId: userId };

  return prisma.booking.findMany({
    where,
    include: {
      service: { include: { category: true } },
      customer: { select: { id: true, name: true } },
      technician: { select: { id: true, name: true } },
      payment: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getBookingById = async (bookingId: string, userId: string, role: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      service: { include: { category: true } },
      customer: { select: { id: true, name: true } },
      technician: { select: { id: true, name: true } },
      payment: true,
      review: true,
    },
  });

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  // Ownership check: only the customer or technician involved can view it (admins bypass this in the admin module)
  const isOwner = booking.customerId === userId || booking.technicianId === userId;
  if (!isOwner) {
    throw new ApiError(403, "You do not have access to this booking");
  }

  return booking;
};