import { pool } from "../../config/db";
import type {
  ICreateEventInput,
  IEventRow,
  IEventWithOrganizerRow,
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

const eventRepository = {
  create,
  findAll,
  findById,
};

export default eventRepository;
