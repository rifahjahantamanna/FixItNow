import { prisma } from "../../lib/prisma";
import { ApiError } from "../../utils/ApiError";
import { CreateReviewInput } from "../../validators/review.validator";

export const createReview = async (customerId: string, input: CreateReviewInput) => {
  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    include: { review: true },
  });

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (booking.customerId !== customerId) {
    throw new ApiError(403, "You can only review your own bookings");
  }

  if (booking.status !== "COMPLETED") {
    throw new ApiError(400, "You can only review a completed booking");
  }

  if (booking.review) {
    throw new ApiError(409, "This booking has already been reviewed");
  }

  return prisma.review.create({
    data: {
      bookingId: booking.id,
      customerId,
      rating: input.rating,
      comment: input.comment,
    },
  });
};