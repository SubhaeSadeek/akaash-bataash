import cookieParser from "cookie-parser";
import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import globalErrorHandler from "./middleware/error.middleware";
import { authRoute } from "./modules/auth/auth.route";

export const app: Application = express();
app.use(express.json());
app.use(cookieParser());

/* *****
 Auth Routes
   *****  */
app.use("/api/v1/auth", authRoute);

/* *****
 Bookings Routes
   *****  */

//  root route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    status: "App is working and this is landing page",
  });
});
app.use(globalErrorHandler);
