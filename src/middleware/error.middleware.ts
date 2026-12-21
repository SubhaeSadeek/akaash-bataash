import type { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sendResponse";

const globalErrorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const statusCode = error.statusCode || 500;

  sendResponse(res, {
    statusCode: statusCode,
    success: false,
    message: error.message || "Internal Server Error",
    errors: error.errors,
  });
};
export default globalErrorHandler;
