import { pool } from "../../config/db";
import ResponseError from "../../errors/responseError";

// create booking
const creatBookingIntoDB = async (payload: any, attendeeId: number) => {
  const { event_id, tickets_booked } = payload;
  if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    throw new ResponseError(400, "Validation Error", [
      {
        field: "Booking Ticket inputs",
        message: "Tickets booked must be a positive integer",
      },
    ]);
  }

  const eventExist = await pool.query(
    `
    SELECT * FROM events
    WHERE id = $1
    `,
    [event_id],
  );
  if (eventExist.rowCount === 0) {
    throw new ResponseError(404, "Not Found", [
      {
        field: "id",
        message: "No event with this id",
      },
    ]);
  }
  if (Number(eventExist.rows[0].organizer_id) === attendeeId) {
    throw new ResponseError(403, "Forbidden!", [
      {
        field: "event owner",
        message: `Organizer is owner of this event, can not book his own event`,
      },
    ]);
  }
  if (new Date(eventExist.rows[0].date).getTime() <= Date.now()) {
    throw new ResponseError(400, "Bad Request, ", [
      {
        field: "date update",
        message: "updating update date/event date has expired",
      },
    ]);
  }
  if (Number(eventExist.rows[0].available_seats) < tickets_booked) {
    throw new ResponseError(400, "Bad Request", [
      {
        field: "vailable ticket",
        message: "insufficient Seats",
      },
    ]);
  }

  //  updateing available seats in event
  await pool.query(
    `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
    [tickets_booked, event_id],
  );

  const bookingResult = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
    SELECT $1, $2, $3:: INTEGER, price * $3, $4
    FROM events
    WHERE id = $1
    RETURNING *`,
    [eventExist.rows[0].id, attendeeId, tickets_booked, "confirmed"],
  );
  return bookingResult.rows[0];
};

// get booking with token
/* 
🗼 set the router with auth (both organizer or attendee)
🗼 set cntroller which is easy: note that it will go with nested object that will do in service 
🗼 get al the bookings made by this ID, SELECT -> bookings, also get the event of that allied booking SELECT -> event with that booking info. 🥏 accha, if booked more than one event, then, how to show??
🔥 booking newest first!!! Order by created_at desc
🗼 tahts all , sts cd: 200 Ok

*/

const getBookingsByUser = async (userId: number) => {
  // data needed: nothing, just logged in Id info, userId 💠 done
  const userExist = await pool.query(
    `
    SELECT * FROM users
    WHERE id = $1
    `,
    [userId],
  );
  if (userExist.rowCount === 0) {
    throw new ResponseError(400, "No user found");
  }
  const bookingResult = await pool.query(
    `
    SELECT id, tickets_booked, total_price, status, created_at, event_id FROM bookings
    WHERE attendee_id = $1
    ORDER BY created_at DESC
    `,
    [userId],
  );
  if (bookingResult.rowCount === 0) {
    throw new ResponseError(404, "booking not found", [
      { field: "attendee id", message: "no booking found by this Id" },
    ]);
  }
  /* const eventResult = await pool.query(
    `
    SELECT id, title, date, location FROM events
    WHERE id = $1
    `,
    [bookingResult.rows[0].event_id],
  ); */
  //   delete bookingResult.rows[0].event_id;
  const userBooking = await Promise.all(
    bookingResult.rows.map(async (booking) => {
      const eventResult = await pool.query(
        `
     SELECT id, title, date, location FROM events
    WHERE id = $1
    `,
        [bookingResult.rows[0].event_id],
      );
      const { event_id, ...bookingData } = booking;
      return {
        id: bookingData.id,
        event: eventResult.rows[0],
        ...bookingData,
      };
    }),
  );
  /*  const userBooking = [
    {
      id: userExist.rows[0].id,
      event: eventResult.rows[0],
      ...bookingResult.rows[0],
    },
  ]; */
  return userBooking;
};

export const bookingService = {
  creatBookingIntoDB,
  getBookingsByUser,
};
