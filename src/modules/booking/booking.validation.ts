import { z } from "zod";
import {
  BOOKING_VALIDATION_MESSAGE,
  COMMON_VALIDATION_MESSAGE,
} from "../../constants";

const MAX_POSTGRES_INT = 2_147_483_647;

export const bookingIdParamsSchema = z.object({
  id: z
    .string({ error: BOOKING_VALIDATION_MESSAGE.idRequired })
    .refine((value) => {
      if (!/^\d+$/.test(value)) {
        return false;
      }

      const id = Number(value);
      return Number.isSafeInteger(id) && id > 0 && id <= MAX_POSTGRES_INT;
    }, BOOKING_VALIDATION_MESSAGE.idPositiveInteger),
});

export const createBookingSchema = z.object({
  event_id: z
    .number({ error: COMMON_VALIDATION_MESSAGE.eventIdRequired })
    .int(BOOKING_VALIDATION_MESSAGE.eventIdInteger)
    .positive(COMMON_VALIDATION_MESSAGE.eventIdPositiveInteger)
    .max(MAX_POSTGRES_INT, BOOKING_VALIDATION_MESSAGE.eventIdTooLarge),
  tickets_booked: z
    .number({ error: BOOKING_VALIDATION_MESSAGE.ticketsRequired })
    .int(BOOKING_VALIDATION_MESSAGE.ticketsInteger)
    .positive(BOOKING_VALIDATION_MESSAGE.ticketsMinimum)
    .max(MAX_POSTGRES_INT, BOOKING_VALIDATION_MESSAGE.ticketsTooLarge),
});
