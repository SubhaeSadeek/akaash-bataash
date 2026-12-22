import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  const body = req.body;
  const organizerId = req.user!.id;
  const result = await eventService.createEventIntoDB(body, organizerId);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: result,
  });
};

const getAllEvents = async (req: Request, res: Response) => {
  const search =
    typeof req.query.search === "string" ? req.query.search : undefined;

  const allEvents = await eventService.getAllEventsFromDB(search);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: allEvents,
  });
};
export const eventController = {
  createEvent,
  getAllEvents,
};
