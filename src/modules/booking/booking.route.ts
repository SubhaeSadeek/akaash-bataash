import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const route = Router();
route.post("/", auth("attendee", "organizer"), bookingController.createBooking);
route.get("/", auth("attendee", "organizer"), bookingController.getUserBooking);

export const bookingRoute = route;
