import { prisma } from "../../lib/prisma";
import { ApiError } from "../../utils/ApiError";
import {
  UpdateProfileInput,
  CreateAvailabilityInput,
  UpdateBookingStatusInput,
  CreateServiceInput
} from "../../validators/technician.validator";

export const updateProfile = async (userId: string, input: UpdateProfileInput) => {
  const profile = await prisma.technicianProfile.findUnique({ where: { userId } });

  if (!profile) {
    throw new ApiError(404, "Technician profile not found");
  }

  return prisma.technicianProfile.update({
    where: { userId },
    data: input,
  });
};

export const addAvailability = async (userId: string, input: CreateAvailabilityInput) => {
  const profile = await prisma.technicianProfile.findUnique({ where: { userId } });

  if (!profile) {
    throw new ApiError(404, "Technician profile not found");
  }

  return prisma.technicianAvailability.create({
    data: {
      technicianProfileId: profile.id,
      startTime: input.startTime,
      endTime: input.endTime,
    },
  });
};

export const getMyAvailability = async (userId: string) => {
  const profile = await prisma.technicianProfile.findUnique({ where: { userId } });

  if (!profile) {
    throw new ApiError(404, "Technician profile not found");
  }

  return prisma.technicianAvailability.findMany({
    where: { technicianProfileId: profile.id },
    orderBy: { startTime: "asc" },
  });
};

// ── The state machine ──────────────────────────────
// Defines which status transitions are legal, keyed by current status.
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  REQUESTED: ["ACCEPTED", "DECLINED"],
  ACCEPTED: [],            // must go through payment (PAID) before IN_PROGRESS — handled in payment stage
  PAID: ["IN_PROGRESS"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: [],
  DECLINED: [],
  CANCELLED: [],
};

export const updateBookingStatus = async (
  bookingId: string,
  technicianUserId: string,
  input: UpdateBookingStatusInput
) => {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (booking.technicianId !== technicianUserId) {
    throw new ApiError(403, "You are not the assigned technician for this booking");
  }

  const allowedNextStates = ALLOWED_TRANSITIONS[booking.status] ?? [];

  if (!allowedNextStates.includes(input.status)) {
    throw new ApiError(
      400,
      `Cannot transition booking from ${booking.status} to ${input.status}`
    );
  }

  return prisma.booking.update({
    where: { id: bookingId },
    data: { status: input.status },
  });
};
export const getMyProfile = async (userId: string) => {
  const profile = await prisma.technicianProfile.findUnique({
    where: { userId },
    include: { services: { include: { category: true } } },
  });

  if (!profile) {
    throw new ApiError(404, "Technician profile not found");
  }

  return profile;
};
export const createService = async (userId: string, input: CreateServiceInput) => {
  const profile = await prisma.technicianProfile.findUnique({ where: { userId } });

  if (!profile) {
    throw new ApiError(404, "Technician profile not found");
  }

  return prisma.service.create({
    data: {
      title: input.title,
      description: input.description,
      price: input.price,
      categoryId: input.categoryId,
      technicianProfileId: profile.id,
    },
  });
};