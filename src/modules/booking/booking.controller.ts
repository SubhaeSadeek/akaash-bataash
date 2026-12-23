import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";

const createBooking = async (req: Request, res: Response) => {
  const body = req.body;
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: "result",
  });
};

export const bookingController = {
  createBooking,
};
