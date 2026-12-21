import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.services";

const createUser = async (req: Request, res: Response) => {
  const body = req.body;
  try {
    const result = await authService.createUserInDB(body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {}
};

export const authController = {
  createUser,
};
