import type { QueryResultRow } from "pg";
import type { TBookingStatus } from "../../types";

export interface ICreateBookingPayload {
  event_id: number;
  tickets_booked: number;
}

export interface IBookingEventRow extends QueryResultRow {
  id: number;
  organizer_id: number;
  date: Date | string;
  available_seats: number;
  price: string | number;
}

export interface IBookingRow extends QueryResultRow {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string | number;
  status: TBookingStatus;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface IBookingResponse {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: TBookingStatus;
  created_at: string;
  updated_at: string;
}

export type TBookingCreationResult =
  | { outcome: "created"; booking: IBookingRow }
  | { outcome: "event_not_found" }
  | { outcome: "insufficient_seats" };
