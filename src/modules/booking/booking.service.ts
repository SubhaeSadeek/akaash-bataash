import { pool } from "../../config/db";
import ResponseError from "../../errors/responseError";

const creatBookingIntoDB = async (payload: any, attendeeId: number) => {
  const { event_id, tickets_booked } = payload;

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
  if (new Date(eventExist.rows[0]).getTime() <= Date.now()) {
    throw new ResponseError(400, "Bad Request");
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
    SELECT $1, $2, $3, price * $3, $4
    FROM events
    WHERE id = $1
    RETURNING *`,
    [eventExist.rows[0].id, attendeeId, tickets_booked, "confirmed"],
  );
};

export const bookingService = {
  creatBookingIntoDB,
};
