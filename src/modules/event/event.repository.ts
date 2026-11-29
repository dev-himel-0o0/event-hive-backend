import { pool } from "../../config/db";
import type { ICreateEventInput, IEventRow } from "./event.interface";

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

const eventRepository = {
  create,
  findAll,
};

export default eventRepository;
