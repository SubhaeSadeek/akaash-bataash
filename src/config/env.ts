import dotenv from "dotenv";
import type { Secret, SignOptions } from "jsonwebtoken";
import path from "node:path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const config = {
  database_url: process.env.DATABASE_URL as string,
  jwt_secret: process.env.JWT_SECRET as Secret,
  jwt_expire_in: process.env.JWT_EXPIRES_IN as NonNullable<
    SignOptions["expiresIn"]
  >,

  port: process.env.PORT,
};

export default config;
