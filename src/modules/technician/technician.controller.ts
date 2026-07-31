import { Request, Response, NextFunction } from "express";
import * as technicianService from "./technician.service";
import { success } from "../../utils/ApiResponse";

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await technicianService.updateProfile(req.user!.userId, req.body);
    success(res, profile, "Profile updated");
  } catch (err) {
    next(err);
  }
};

export const addAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const slot = await technicianService.addAvailability(req.user!.userId, req.body);
    success(res, slot, "Availability added", 201);
  } catch (err) {
    next(err);
  }
};

export const getMyAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const slots = await technicianService.getMyAvailability(req.user!.userId);
    success(res, slots, "Availability fetched");
  } catch (err) {
    next(err);
  }
};

export const updateBookingStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const booking = await technicianService.updateBookingStatus(
      req.params.id as string,
      req.user!.userId,
      req.body
    );
    success(res, booking, "Booking status updated");
  } catch (err) {
    next(err);
  }
};
export const getMyProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await technicianService.getMyProfile(req.user!.userId);
    success(res, profile, "Profile fetched");
  } catch (err) {
    next(err);
  }
};
export const createService = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const service = await technicianService.createService(req.user!.userId, req.body);
    success(res, service, "Service created", 201);
  } catch (err) {
    next(err);
  }
};