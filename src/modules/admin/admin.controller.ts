import { Request, Response, NextFunction } from "express";
import * as adminService from "./admin.service";
import { success } from "../../utils/ApiResponse";

export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await adminService.getAllUsers();
    success(res, users, "Users fetched");
  } catch (err) {
    next(err);
  }
};

export const updateUserStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await adminService.updateUserStatus(req.params.id as string, req.body);
    success(res, user, "User status updated");
  } catch (err) {
    next(err);
  }
};

export const getAllBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookings = await adminService.getAllBookings();
    success(res, bookings, "Bookings fetched");
  } catch (err) {
    next(err);
  }
};

export const getAllCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await adminService.getAllCategories();
    success(res, categories, "Categories fetched");
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await adminService.createCategory(req.body);
    success(res, category, "Category created", 201);
  } catch (err) {
    next(err);
  }
};
export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await adminService.deleteCategory(req.params.id as string);
    success(res, result, "Category deleted");
  } catch (err) {
    next(err);
  }
};