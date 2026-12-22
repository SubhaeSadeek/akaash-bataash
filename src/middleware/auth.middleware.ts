import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

import type { UserRole } from "../types";

import { pool } from "../config/db";
import config from "../config/env";
import sendResponse from "../utils/sendResponse";
const auth = (...roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization;
    if (!token) {
      res.status(401).json({
        success: false,
        message: "Not allowed! unauthorize access",
      });
    }
    const decoded = jwt.verify(
      token as string,
      config.jwt_secret,
    ) as JwtPayload;
    console.log(decoded);
    const result = await pool.query(
      `
        SELECT id, name, email, role FROM users
        WHERE email = $1
    `,
      [decoded.email],
    );
    if (result.rowCount === 0) {
      return sendResponse(res, {
        statusCode: 409,
        success: false,
        message: "Unauthorized access",
      });
    }
    if (roles.length === 0 || !roles.includes(result.rows[0].role)) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Acess forbidden or unauthorized access!",
      });
    }

    req.user = result.rows[0];

    next();
  };
};

export default auth;
