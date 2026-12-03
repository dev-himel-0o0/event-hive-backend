import { pool } from "../../config/db";
import type {
  ICreateEventInput,
  IEventRow,
  IEventWithOrganizerRow,
  IUpdateEventInput,
} from "./event.interface";

const create = async (payload: ICreateEventInput): Promise<IEventRow> => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

  const result = await pool.query<IEventRow>(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING
      id,
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
      created_at,
      updated_at`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  const event = result.rows[0];

  if (!event) {
    throw new Error("Event creation failed");
  }

  return event;
};

const escapeLikePattern = (value: string): string =>
  value.replace(/[!%_]/g, "!$&");

const findAll = async (search?: string): Promise<IEventRow[]> => {
  if (search?.trim()) {
    const result = await pool.query<IEventRow>(
      `SELECT
        id,
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id,
        created_at,
        updated_at
      FROM events
      WHERE (
        title ILIKE $1 ESCAPE '!'
        OR description ILIKE $1 ESCAPE '!'
      )
      ORDER BY created_at DESC, id DESC`,
      [`%${escapeLikePattern(search)}%`],
    );

    return result.rows;
  }

  const result = await pool.query<IEventRow>(
    `SELECT
      id,
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
      created_at,
      updated_at
    FROM events
    ORDER BY created_at DESC, id DESC`,
  );

  return result.rows;
};

const findById = async (id: number): Promise<IEventWithOrganizerRow | null> => {
  const result = await pool.query<IEventWithOrganizerRow>(
    `SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      e.created_at,
      e.updated_at,
      u.id AS organizer_user_id,
      u.name AS organizer_name,
      u.email AS organizer_email
    FROM events e
    INNER JOIN users u ON u.id = e.organizer_id
    WHERE e.id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
};

const sumConfirmedTickets = async (eventId: number): Promise<number> => {
  const result = await pool.query<{ sold: number }>(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int
      AS sold
      FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'`,
    [eventId],
  );

  return result.rows[0]?.sold ?? 0;
};

const hasConfirmedBookings = async (eventId: number): Promise<boolean> => {
  const result = await pool.query<{ has_confirmed_bookings: boolean }>(
    `SELECT EXISTS (
      SELECT 1
      FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'
     ) AS has_confirmed_bookings`,
    [eventId],
  );

  return result.rows[0]?.has_confirmed_bookings ?? false;
};

const deleteIfNoConfirmedBookings = async (id: number): Promise<boolean> => {
  const result = await pool.query(
    `DELETE FROM events
      WHERE id = $1
      AND NOT EXISTS (
        SELECT 1
        FROM bookings
        WHERE event_id = $1
        AND status = 'confirmed'
      )
      RETURNING id`,
    [id],
  );

  return (result.rowCount ?? 0) > 0;
};

const updateById = async (
  id: number,
  payload: IUpdateEventInput,
): Promise<IEventRow | null> => {
  const values: (string | number)[] = [];
  const assignments: string[] = [];

  const addAssignment = (column: string, value: string | number): void => {
    values.push(value);
    assignments.push(`${column} = $${values.length}`);
  };

  if (payload.title !== undefined) addAssignment("title", payload.title);

  if (payload.description !== undefined) {
    addAssignment("description", payload.description);
  }

  if (payload.category !== undefined) {
    addAssignment("category", payload.category);
  }

  if (payload.date !== undefined) addAssignment("date", payload.date);

  if (payload.location !== undefined)
    addAssignment("location", payload.location);

  if (payload.total_seats !== undefined) {
    addAssignment("total_seats", payload.total_seats);
  }

  if (payload.available_seats !== undefined) {
    addAssignment("available_seats", payload.available_seats);
  }

  if (payload.price !== undefined) addAssignment("price", payload.price);

  if (assignments.length === 0) {
    throw new Error("No fields to update");
  }

  values.push(id);

  const result = await pool.query<IEventRow>(
    `UPDATE events
      SET ${assignments.join(", ")}, updated_at = NOW()
      WHERE id = $${values.length}
      RETURNING
        id,
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id,
        created_at,
        updated_at`,
    values,
  );

  return result.rows[0] ?? null;
};

const eventRepository = {
  create,
  findAll,
  findById,
  sumConfirmedTickets,
  hasConfirmedBookings,
  deleteIfNoConfirmedBookings,
  updateById,
};

export default eventRepository;
