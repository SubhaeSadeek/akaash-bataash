import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import ResponseError from "../../errors/responseError";
import type { CreateUser } from "../../types";

const createUserInDB = async (payload: CreateUser) => {
  const { name, email, password, role } = payload;
  if (!name || !email || !password || !role) {
    throw new ResponseError(400, "Validation failed", [
      { field: "body", message: "Name, email, or password is required." },
    ]);
  }
  if (role !== "organizer" && role !== "attendee") {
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

export const authService = {
  createUserInDB,
};
