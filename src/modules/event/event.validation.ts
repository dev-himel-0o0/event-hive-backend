import { z } from "zod";
import {
  COMMON_VALIDATION_MESSAGE,
  EVENT_VALIDATION_MESSAGE,
} from "../../constants";

const isoDateTimeSchema = z.iso.datetime({ offset: true, local: true });
const isoDateSchema = z.iso.date();

const hasAtMostTwoDecimalPlaces = (value: number): boolean =>
  Math.abs(value * 100 - Math.round(value * 100)) < 1e-8;

const isValidIsoDate = (value: string): boolean => {
  const matchesIsoFormat =
    isoDateTimeSchema.safeParse(value).success ||
    isoDateSchema.safeParse(value).success;

  return matchesIsoFormat && !Number.isNaN(new Date(value).getTime());
};

export const getAllEventsQuerySchema = z.object({
  search: z.preprocess(
    (value) => (Array.isArray(value) ? value[0] : value),
    z
      .string({ error: EVENT_VALIDATION_MESSAGE.searchMustBeString })
      .trim()
      .optional(),
  ),
});

const MAX_EVENT_ID = 2_147_483_647;

export const eventIdParamsSchema = z.object({
  id: z
    .string({ error: COMMON_VALIDATION_MESSAGE.eventIdRequired })
    .refine((value) => {
      if (!/^\d+$/.test(value)) {
        return false;
      }

      const id = Number(value);
      return Number.isSafeInteger(id) && id > 0 && id <= MAX_EVENT_ID;
    }, COMMON_VALIDATION_MESSAGE.eventIdPositiveInteger),
});

export const createEventSchema = z.object({
  title: z
    .string({ error: EVENT_VALIDATION_MESSAGE.titleRequired })
    .trim()
    .min(1, EVENT_VALIDATION_MESSAGE.titleRequired)
    .max(255, EVENT_VALIDATION_MESSAGE.titleTooLong),
  description: z
    .string({ error: EVENT_VALIDATION_MESSAGE.descriptionRequired })
    .trim()
    .min(1, EVENT_VALIDATION_MESSAGE.descriptionRequired),
  category: z
    .string({ error: EVENT_VALIDATION_MESSAGE.categoryRequired })
    .trim()
    .min(1, EVENT_VALIDATION_MESSAGE.categoryRequired)
    .max(100, EVENT_VALIDATION_MESSAGE.categoryTooLong),
  date: z
    .string({ error: EVENT_VALIDATION_MESSAGE.dateRequired })
    .trim()
    .min(1, EVENT_VALIDATION_MESSAGE.dateRequired)
    .refine(isValidIsoDate, EVENT_VALIDATION_MESSAGE.invalidDate),
  location: z
    .string({ error: EVENT_VALIDATION_MESSAGE.locationRequired })
    .trim()
    .min(1, EVENT_VALIDATION_MESSAGE.locationRequired),
  total_seats: z
    .number({ error: EVENT_VALIDATION_MESSAGE.totalSeatsRequired })
    .int(EVENT_VALIDATION_MESSAGE.totalSeatsInteger)
    .positive(EVENT_VALIDATION_MESSAGE.totalSeatsPositive)
    .max(2_147_483_647, EVENT_VALIDATION_MESSAGE.totalSeatsTooLarge),
  price: z
    .number({ error: EVENT_VALIDATION_MESSAGE.priceRequired })
    .refine(Number.isFinite, EVENT_VALIDATION_MESSAGE.priceFinite)
    .min(0, EVENT_VALIDATION_MESSAGE.priceNonNegative)
    .max(99_999_999.99, EVENT_VALIDATION_MESSAGE.priceTooLarge)
    .refine(
      hasAtMostTwoDecimalPlaces,
      EVENT_VALIDATION_MESSAGE.priceDecimalPlaces,
    ),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    EVENT_VALIDATION_MESSAGE.atLeastOneField,
  );
