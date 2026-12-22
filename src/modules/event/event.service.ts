import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";

/* 
***** CREATE EVENT **********
-ONLY ORGANIZER can create EVENT 🛸 
-route create, give auth("organizer") in the POST /events 🥏 
- cntroller is simple, make sure match with requirement 👨‍👧‍👦 
- service layer need  Validation and throw errorSQL
- service layer need  SQL and initialize total seat = available seat at initiation/INSERT
-return to controller
- ALL SET, check in posman for desired outcome!!!
*/
const createEventIntoDB = async (payload: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
    INSERT INTO events(title, description, category, date, location, total_seats, available_seats, price, organizer_id)
    VALUES($1, $2, $3, $4, $5, $6, $6, $7, $8) RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );
  return result.rows[0];
};

export const eventService = {
  createEventIntoDB,
};
