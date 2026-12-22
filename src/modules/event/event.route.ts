import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { eventController } from "./event.controller";

const route = Router();
// Create  Event
route.post("/", auth("organizer"), eventController.createEvent);
// Get ALL events
route.get("/", eventController.getAllEvents);

export const eventRoute = route;
