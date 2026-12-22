import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.services";

const createUser = async (req: Request, res: Response) => {
  const body = req.body;

  const result = await authService.createUserInDB(body);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "User registered successfully",
    data: result,
  });
};

const loginUser = async (req: Request, res: Response) => {
  const body = req.body;
  const result = await authService.loginUserFromDB(body);
  const { token } = result;
  res.cookie("jwtToken", token, {
    secure: false,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    domain: "localhost",
  });
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Login successful",
    data: result,
  });
};
export const authController = {
  createUser,
  loginUser,
};
