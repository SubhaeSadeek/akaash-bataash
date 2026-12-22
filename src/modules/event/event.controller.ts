import type { Request, Response } from "express";
import ResponseError from "../../errors/responseError";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

// create event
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

// get all events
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

// get single event
const getSingleEvent = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== "string" || !id.trim()) {
    throw new ResponseError(400, "Valid event ID is required");
  }
  const singleEvent = await eventService.getSingleEventFromDB(id);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: singleEvent,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
};
