import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../../config/db";
import config from "../../config/env";
import ResponseError from "../../errors/responseError";
import type { CreateUser } from "../../types";

/* *************** */
// CREATE USER
/* *************** */
const createUserInDB = async (payload: CreateUser) => {
  const { name, email, password, role } = payload;
  if (!name || !email || !password) {
    throw new ResponseError(400, "Validation failed", [
      { field: "body", message: "Name, email, or password is required." },
    ]);
  }
  if (role !== undefined && role !== "organizer" && role !== "attendee") {
    throw new ResponseError(400, "Validation failed", [
      {
        field: "role",
        message: "role is only for either attendee or organizer",
      },
    ]);
  }

  const userExists = await pool.query(
    `
    SELECT * FROM users
    WHERE email = $1 
    `,
    [email],
  );

  if (userExists.rows.length > 0) {
    throw new ResponseError(409, "This email is already been registered!", [
      { field: "email matched", message: "User may already exits!" },
    ]);
  }
  const hashedPass = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    INSERT INTO users(name, email, password, role)
    VALUES($1, $2, $3, COALESCE ($4, 'attendee'))
    RETURNING * 
    `,
    [name, email, hashedPass, role],
  );
  delete result.rows[0].password;
  return result.rows[0];
};

/* ********** */
// LOGIN USER
/* ********** */
const loginUserFromDB = async (payload: Omit<CreateUser, "name" | "role">) => {
  const { email, password } = payload;
  const errors: { field: string; message: string }[] = [];

  if (!email || typeof email !== "string" || !email.trim()) {
    errors.push({ field: "email", message: "Email is required" });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({ field: "email", message: "Invalid email format" });
  }

  if (!password || typeof password !== "string" || !password.trim()) {
    errors.push({ field: "password", message: "Password is required" });
  }

  if (errors.length > 0) {
    throw new ResponseError(400, "Validation failed", errors);
  }

  const user = await pool.query(
    `
  SELECT * FROM users 
  WHERE email = $1
  `,
    [email],
  );
  if (!user.rowCount) {
    throw new ResponseError(401, "invalid email or password", [
      {
        field: "email or password",
        message: "email or password missmatch",
      },
    ]);
  }
  const emailMatched = await bcrypt.compare(password, user.rows[0].password);
  if (!emailMatched) {
    throw new ResponseError(401, "invalid email or password", [
      {
        field: "email or password",
        message: "email or password missmatch",
      },
    ]);
  }
  const payloadForJWT = {
    id: user.rows[0].id,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };
  const jwtToken = jwt.sign(payloadForJWT, config.jwt_secret, {
    expiresIn: config.jwt_expire_in,
  });

  delete user.rows[0].password;
  const { created_at, updated_at, ...userForJson } = user.rows[0];

  return { token: jwtToken, user: userForJson };
};

export const authService = {
  createUserInDB,
  loginUserFromDB,
};
