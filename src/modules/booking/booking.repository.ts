import { pool } from "../../config/db";
import type {
  IBookingEventRow,
  IBookingRow,
  IUserBookingRow,
  TBookingCreationResult,
} from "./booking.interface";

const findEventById = async (
  eventId: number,
): Promise<IBookingEventRow | null> => {
  const result = await pool.query<IBookingEventRow>(
    `SELECT
      id,
      organizer_id,
      date,
      available_seats,
      price
    FROM events
    WHERE id = $1`,
    [eventId],
  );

  return result.rows[0] ?? null;
};

const createWithSeatReservation = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
): Promise<TBookingCreationResult> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query<IBookingEventRow>(
      `SELECT
        id,
        organizer_id,
        date,
        available_seats,
        price
      FROM events
      WHERE id = $1
      FOR UPDATE`,
      [eventId],
    );

    const event = eventResult.rows[0];

    if (!event) {
      await client.query("ROLLBACK");
      return { outcome: "event_not_found" };
    }

    if (event.available_seats < ticketsBooked) {
      await client.query("ROLLBACK");
      return { outcome: "insufficient_seats" };
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = NOW()
       WHERE id = $2`,
      [ticketsBooked, eventId],
    );

    const totalPriceInCents =
      Math.round(Number(event.price) * 100) * ticketsBooked;
    const totalPrice = (totalPriceInCents / 100).toFixed(2);

    const bookingResult = await client.query<IBookingRow>(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING
        id,
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status,
        created_at,
        updated_at`,
      [eventId, attendeeId, ticketsBooked, totalPrice],
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new Error("Booking creation failed");
    }

    await client.query("COMMIT");

    return { outcome: "created", booking };
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Failed to rollback booking transaction:", rollbackError);
    }

    throw error;
  } finally {
    client.release();
  }
};

const findAllByAttendeeId = async (
  attendeeId: number,
): Promise<IUserBookingRow[]> => {
  const result = await pool.query<IUserBookingRow>(
    `SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      e.id AS event_id,
      e.title AS event_title,
      e.date AS event_date,
      e.location AS event_location
    FROM bookings b
    INNER JOIN events e ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId],
  );

  return result.rows;
};

const bookingRepository = {
  findEventById,
  createWithSeatReservation,
  findAllByAttendeeId,
};

export default bookingRepository;
