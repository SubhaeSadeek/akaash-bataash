import { Router } from "express";
import { authController } from "./auth.controller";

const route = Router();

// User signup route
route.post("/signup", authController.createUser);

// User login route
route.post("/login", authController.loginUser);

export const authRoute = route;
