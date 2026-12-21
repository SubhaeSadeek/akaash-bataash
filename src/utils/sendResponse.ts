import type { Response } from "express";
type TError = {
  field: string;
  message: string;
};
type TResponse<T> = {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  error?: any;
  errors?: TError[];
};

const sendResponse = <T>(res: Response, data: TResponse<T>) => {
  res.status(data.statusCode).json({
    success: data.success,
    message: data.message,
    data: data.data,
    error: data.error,
    errors: data.errors,
  });
};

export default sendResponse;
