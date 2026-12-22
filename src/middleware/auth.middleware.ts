import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

import type { UserRole } from "../types";

import { pool } from "../config/db";
import config from "../config/env";
import sendResponse from "../utils/sendResponse";
const auth = (...roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const tokenHeader = req.headers.authorization;

    if (!tokenHeader) {
      return sendResponse(res, {
        statusCode: 401,
        success: false,
        message: "Unauthorized access",
      });
    }

    const token = tokenHeader.startsWith("Bearer ")
      ? tokenHeader.slice(7).trim()
      : tokenHeader.trim();

    const decoded = jwt.verify(
      token as string,
      config.jwt_secret,
    ) as JwtPayload;

    if (!decoded.email) {
      return sendResponse(res, {
        statusCode: 401,
        success: false,
        message: "Unauthorized access",
      });
    }
    const result = await pool.query(
      `
        SELECT id, name, email, role FROM users
        WHERE email = $1
    `,
      [decoded.email],
    );
    if (result.rowCount === 0) {
      return sendResponse(res, {
        statusCode: 401,
        success: false,
        message: "Unauthorized access",
      });
    }
    if (roles.length === 0 || !roles.includes(result.rows[0].role)) {
      return sendResponse(res, {
        statusCode: 403,
        success: false,
        message: "caller is not an organizer!",
      });
    }

    req.user = result.rows[0];

    next();
  };
};

export default auth;
