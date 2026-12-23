import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { eventController } from "./event.controller";

const route = Router();
// Create  Event
route.post("/", auth("organizer"), eventController.createEvent);
// Get ALL events
route.get("/", eventController.getAllEvents);
// get SINGLE Event
route.get("/:id", eventController.getSingleEvent);
// Update an Event
route.patch("/:id", auth("organizer"), eventController.updateEvent);
// delete an event
route.delete("/:id", auth("organizer"), eventController.deleteEvent);
export const eventRoute = route;
