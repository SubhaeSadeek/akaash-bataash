import { pool } from "../../config/db";
import ResponseError from "../../errors/responseError";
import type { IEvent } from "./event.interface";

// create Event
const createEventIntoDB = async (payload: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    !total_seats ||
    price === undefined ||
    price === null
  ) {
    throw new ResponseError(
      400,
      "Please give the required field, one or more input missing",
      [{ field: "one or more input missing", message: "Input data required!" }],
    );
  }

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
// Get All Event
const getAllEventsFromDB = async (search?: string) => {
  /* 
    - IF search exist, put that in query with Ilike,  and return
    -if plain, order by creater_at DESC
    */
  if (search && search !== "") {
    const result = await pool.query(
      `
        SELECT * FROM events
        WHERE title ILIKE $1 OR description ILIKE $1
        
        `,
      [`%${search}%`],
    );
    return result.rows;
  }

  if (!search) {
    const result = await pool.query(`
        SELECT * FROM events
        ORDER BY created_at DESC
        `);
    return result.rows;
  }
};

const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
    SELECT * FROM events
    WHERE id = $1
    `,
    [id],
  );
  if (result.rowCount === 0) {
    throw new ResponseError(401, "No Event found", [
      {
        field: "id",
        message: "id missmatch",
      },
    ]);
  }
  return result.rows[0];
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
};
