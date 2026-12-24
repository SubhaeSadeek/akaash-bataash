import { pool } from "../../config/db";
import ResponseError from "../../errors/responseError";
import type { IEvent, IUpdatableInputFromReqBody } from "./event.interface";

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
// Get single Event
const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
    SELECT * FROM events
    WHERE id = $1
    `,
    [id],
  );
  if (result.rowCount === 0) {
    throw new ResponseError(404, "event not found", [
      {
        field: "id",
        message: "id missmatch",
      },
    ]);
  }
  return result.rows[0];
};

// update event
const updateEvent = async (
  eventId: string,
  organizerId: number,
  payload: IUpdatableInputFromReqBody,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  // check event exist and enrolled user own this event or not
  const eventExist = await pool.query(
    `
  SELECT * FROM events
  WHERE id = $1
  `,
    [eventId],
  );
  if (eventExist.rowCount === 0) {
    throw new ResponseError(404, "event not found", [
      {
        field: "id",
        message: "No event with this id",
      },
    ]);
  }
  if (parseInt(eventExist.rows[0].organizer_id) !== organizerId) {
    throw new ResponseError(403, "not the owner", [
      {
        field: "event owner",
        message: "Organizer id is not matched with event creator Id",
      },
    ]);
  }

  // Seat already sold and available seats are validating
  // ? calculating and setting available seat that can be upadateble
  let availableSeats: number | null = null;

  if (total_seats !== undefined) {
    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'`,
      [eventId],
    );

    const sold = Number(soldResult.rows[0].sold);

    if (total_seats < sold) {
      throw new ResponseError(400, "Total seats are below tickets sold");
    }
    // updatabel seats sets here
    availableSeats = total_seats - sold;
  }
  const result = await pool.query(
    `UPDATE events
       SET
         title = COALESCE($1, title),
         description = COALESCE($2, description),
         category = COALESCE($3, category),
         date = COALESCE($4, date),
         location = COALESCE($5, location),
         total_seats = COALESCE($6, total_seats),
         price = COALESCE($7, price),
         available_seats = COALESCE($8, available_seats),
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      availableSeats,
      eventId,
    ],
  );
  return result.rows[0];
};

// delete event
const deleteEvent = async (eventId: string, organizerId: number) => {
  const eventExist = await pool.query(
    `
  SELECT * FROM events
  WHERE id = $1
  `,
    [eventId],
  );
  if (eventExist.rowCount === 0) {
    throw new ResponseError(404, "event not found", [
      {
        field: "id",
        message: "No event with this id",
      },
    ]);
  }
  if (Number(eventExist.rows[0].organizer_id) !== organizerId) {
    throw new ResponseError(403, "not the owner", [
      {
        field: "event owner",
        message: "Organizer id is not matched with event creator Id",
      },
    ]);
  }
  const bookingStatus = "confirmed";
  const confirmedBookings = await pool.query(
    `
    SELECT * FROM bookings
    WHERE event_id = $1
         AND status = $2 
    `,
    [eventId, bookingStatus],
  );

  if (confirmedBookings.rowCount !== 0) {
    throw new ResponseError(400, "bad Request", [
      {
        field: "status",
        message: "booking status confirmed exists, can not delete event",
      },
    ]);
  }

  const deleted = await pool.query(
    `
  DELETE FROM events
  WHERE id = $1 AND organizer_id = $2 
   `,
    [eventId, organizerId],
  );
  if (deleted.rowCount === 0) {
    throw new ResponseError(400, "event can not be deleted");
  } else return null;
};
export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEvent,
  deleteEvent,
};
