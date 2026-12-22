import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { authController } from "./auth.controller";

const route = Router();

// User signup route
route.post("/signup", auth("organizer"), authController.createUser);

// User login route
route.post("/login", authController.loginUser);

export const authRoute = route;
