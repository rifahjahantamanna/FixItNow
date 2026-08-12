import { Request, Response, NextFunction } from "express";
import * as authService from "./auth.service";
import { success } from "../../utils/ApiResponse";

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.registerUser(req.body);
    success(res, result, "Registration successful", 201);
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.loginUser(req.body);
    success(res, result, "Login successful");
  } catch (err) {
    next(err);
  }
};

export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.getCurrentUser(req.user!.userId);
    success(res, user, "Current user fetched");
  } catch (err) {
    next(err);
  }
};

export const updateMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.updateMe(req.user!.userId, req.body);
    success(res, user, "Profile updated");
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.changePassword(req.user!.userId, req.body);
    success(res, result, "Password changed");
  } catch (err) {
    next(err);
  }
};