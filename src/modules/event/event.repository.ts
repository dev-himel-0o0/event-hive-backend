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

const eventRepository = {
  create,
};

export default eventRepository;
