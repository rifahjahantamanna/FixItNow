import { Request, Response, NextFunction } from "express";
import * as bookingService from "./booking.service";
import { success } from "../../utils/ApiResponse";

export const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const booking = await bookingService.createBooking(req.user!.userId, req.body);
    success(res, booking, "Booking created", 201);
  } catch (err) {
    next(err);
  }
};

export const getMyBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookings = await bookingService.getMyBookings(req.user!.userId, req.user!.role);
    success(res, bookings, "Bookings fetched");
  } catch (err) {
    next(err);
  }
};

export const getBookingById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const booking = await bookingService.getBookingById(
      req.params.id as string,
      req.user!.userId,
      req.user!.role
    );
    success(res, booking, "Booking fetched");
  } catch (err) {
    next(err);
  }
};