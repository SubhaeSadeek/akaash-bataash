import cookieParser from "cookie-parser";
import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import globalErrorHandler from "./middleware/error.middleware";
import { authRoute } from "./modules/auth/auth.route";
import { bookingRoute } from "./modules/booking/booking.route";
import { eventRoute } from "./modules/event/event.route";

const app: Application = express();
app.use(express.json());
app.use(cookieParser());

/* *****
 Auth Routes
   *****  */
app.use("/api/v1/auth", authRoute);

/* *****
 EVENTS Routes
   *****  */
app.use("/api/v1/events", eventRoute);
/* *****
 Bookings Routes
   *****  */

app.use("/api/v1/bookings", bookingRoute);

//  root route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    status: "App is working and this is landing page",
  });
});
app.use(globalErrorHandler);
export default app;
