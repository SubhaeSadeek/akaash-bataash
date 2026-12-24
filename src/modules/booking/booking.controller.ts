import type { Request, Response } from "express";
import ResponseError from "../../errors/responseError";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

// create booking
const createBooking = async (req: Request, res: Response) => {
  const body = req.body;
  if (!body || Object.keys(body).length === 0) {
    throw new ResponseError(400, "empty body", [
      {
        field: "empty body",
        message:
          "need to send reqest body id of event and total tickets/seats wants to buy",
      },
    ]);
  }
  const bookingResult = await bookingService.creatBookingIntoDB(
    body,
    req.user!.id,
  );
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: bookingResult,
  });
};
// ?getting useer booking
const getUserBooking = async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const bookingResult = await bookingService.getBookingsByUser(userId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: bookingResult,
  });
};

// Cancel booking
const cancelBooking = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const userId = req.user!.id;
  //   console.log(userId);
  const result = await bookingService.cancelBooking(id, userId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Booking cancelled successfully",
    data: result,
  });
};

export const bookingController = {
  createBooking,
  getUserBooking,
  cancelBooking,
};
