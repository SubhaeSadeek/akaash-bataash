import type { Request, Response } from "express";
import ResponseError from "../../errors/responseError";
import sendResponse from "../../utils/sendResponse";
import { updatableFileds, type TUpdatableField } from "./event.interface";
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
    throw new ResponseError(400, "invalid id");
  }
  const singleEvent = await eventService.getSingleEventFromDB(id);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: singleEvent,
  });
};

// Update Event
const updateEvent = async (req: Request, res: Response) => {
  const eventId = req.params.id;
  // id check
  if (typeof eventId !== "string" || !eventId.trim()) {
    throw new ResponseError(400, "Invalid Id");
  }
  // empty req body check
  if (!req.body || Object.keys(req.body).length === 0) {
    throw new ResponseError(400, "empty body", [
      { field: "empty body", message: "at least one field required" },
    ]);
  }

  // INVALIDE FILEDS checks
  const reqFields = Object.keys(req.body);
  const invalidFields = reqFields.filter(
    (field) => !updatableFileds.includes(field as TUpdatableField),
  );
  if (invalidFields.length > 0) {
    throw new ResponseError(400, "invalid input field", [
      {
        field: "invalid update fields",
        message:
          "only fields updatables are title, description, category, date, location, total_seats, price",
      },
    ]);
  }

  const result = await eventService.updateEvent(
    eventId,
    req.user!.id,
    req.body,
  );
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: result,
  });
};

// delete Event

const deleteEvent = async (req: Request, res: Response) => {
  const eventId = req.params.id;
  // id check
  if (typeof eventId !== "string" || !eventId.trim()) {
    throw new ResponseError(400, "Invalid Id");
  }
  const result = await eventService.deleteEvent(eventId, req.user!.id);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: "EVENT DELTEEEEEEEEEEEEE",
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
