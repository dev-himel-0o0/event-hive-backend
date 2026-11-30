import { z } from "zod";

const MAX_POSTGRES_INT = 2_147_483_647;

export const createBookingSchema = z.object({
  event_id: z
    .number({ error: "Event id is required" })
    .int("Event id must be an integer")
    .positive("Event id must be a positive integer")
    .max(MAX_POSTGRES_INT, "Event id is too large"),
  tickets_booked: z
    .number({ error: "Tickets booked is required" })
    .int("Tickets booked must be an integer")
    .positive("Tickets booked must be at least 1")
    .max(MAX_POSTGRES_INT, "Tickets booked is too large"),
});
