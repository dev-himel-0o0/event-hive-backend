import { pool } from "../../config/db";
import type {
  IBookingEventRow,
  IBookingRow,
  IBookingWithEventDateRow,
  ICreateBookingInput,
  IUserBookingRow,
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

const create = async (payload: ICreateBookingInput): Promise<IBookingRow> => {
  const { event_id, attendee_id, tickets_booked, total_price } = payload;

  await pool.query(
    `UPDATE events
      SET available_seats = available_seats - $1,
      updated_at = NOW()
      WHERE id = $2`,
    [tickets_booked, event_id],
  );

  const result = await pool.query<IBookingRow>(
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
    [event_id, attendee_id, tickets_booked, total_price],
  );

  const booking = result.rows[0];

  if (!booking) {
    throw new Error("Booking creation failed");
  }

  return booking;
};

const findById = async (
  id: number,
): Promise<IBookingWithEventDateRow | null> => {
  const result = await pool.query<IBookingWithEventDateRow>(
    `SELECT
      b.id,
      b.event_id,
      b.attendee_id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      b.updated_at,
      e.date AS event_date
    FROM bookings b
    INNER JOIN events e ON e.id = b.event_id
    WHERE b.id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
};

const cancel = async (
  bookingId: number,
  eventId: number,
  ticketsBooked: number,
): Promise<IBookingRow> => {
  const bookingResult = await pool.query<IBookingRow>(
    `UPDATE bookings
     SET status = 'cancelled',
     updated_at = NOW()
     WHERE id = $1
     RETURNING
       id,
       event_id,
       attendee_id,
       tickets_booked,
       total_price,
       status,
       created_at,
       updated_at`,
    [bookingId],
  );

  const booking = bookingResult.rows[0];

  if (!booking) {
    throw new Error("Booking cancellation failed");
  }

  const eventUpdateResult = await pool.query(
    `UPDATE events
     SET available_seats = available_seats + $1,
         updated_at = NOW()
     WHERE id = $2`,
    [ticketsBooked, eventId],
  );

  if ((eventUpdateResult.rowCount ?? 0) === 0) {
    throw new Error("Event not found while cancelling booking");
  }

  return booking;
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
  create,
  findById,
  cancel,
  findAllByAttendeeId,
};

export default bookingRepository;
