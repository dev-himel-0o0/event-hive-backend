import { z } from "zod";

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
      .string({ error: "Search must be a string" })
      .trim()
      .optional(),
  ),
});

export const createEventSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(1, "Title is required")
    .max(255, "Title must be at most 255 characters"),
  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(1, "Description is required"),
  category: z
    .string({ error: "Category is required" })
    .trim()
    .min(1, "Category is required")
    .max(100, "Category must be at most 100 characters"),
  date: z
    .string({ error: "Date is required" })
    .trim()
    .min(1, "Date is required")
    .refine(isValidIsoDate, "Date must be a valid ISO 8601 date"),
  location: z
    .string({ error: "Location is required" })
    .trim()
    .min(1, "Location is required"),
  total_seats: z
    .number({ error: "Total seats is required" })
    .int("Total seats must be an integer")
    .positive("Total seats must be greater than 0")
    .max(2_147_483_647, "Total seats is too large"),
  price: z
    .number({ error: "Price is required" })
    .refine(Number.isFinite, "Price must be a finite number")
    .min(0, "Price must be 0 or greater")
    .max(99_999_999.99, "Price is too large")
    .refine(
      hasAtMostTwoDecimalPlaces,
      "Price must have at most 2 decimal places",
    ),
});
