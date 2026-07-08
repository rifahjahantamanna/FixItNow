import { Request, Response, NextFunction } from "express";
import * as serviceService from "./service.service";
import { success } from "../../utils/ApiResponse";

export const getServices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await serviceService.getServices(req.validatedQuery as any);
    success(res, result, "Services fetched");
  } catch (err) {
    next(err);
  }
};

export const getTechnicians = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await serviceService.getTechnicians(req.validatedQuery as any);
    success(res, result, "Technicians fetched");
  } catch (err) {
    next(err);
  }
};

export const getTechnicianById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const technician = await serviceService.getTechnicianById(req.params.id as string);
    success(res, technician, "Technician fetched");
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await serviceService.getCategories();
    success(res, categories, "Categories fetched");
  } catch (err) {
    next(err);
  }
};