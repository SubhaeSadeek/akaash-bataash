import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const route = Router();
// create booking
route.post("/", auth("attendee", "organizer"), bookingController.createBooking);
// get all bookings belong to the attendee booked them
route.get("/", auth("attendee", "organizer"), bookingController.getUserBooking);

// cancel booking by the attendee who booked them
route.patch(
  "/:id/cancel",
  auth("attendee", "organizer"),
  bookingController.cancelBooking,
);
export const bookingRoute = route;
