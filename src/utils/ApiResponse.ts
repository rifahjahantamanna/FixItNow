import { Response } from "express";

export const success = (
  res: Response,
  data: any = null,
  message: string = "Success",
  statusCode: number = 200
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const error = (
  res: Response,
  statusCode: number = 500,
  message: string = "Something went wrong",
  errorDetails: any = null
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errorDetails,
  });
};