import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import type { CreateUser } from "../../types";

const createUserInDB = async (payload: CreateUser) => {
  const { name, email, password, role } = payload;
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
