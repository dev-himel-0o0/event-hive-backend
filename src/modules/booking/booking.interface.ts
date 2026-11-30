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

export interface IBookingWithEventDateRow extends IBookingRow {
  event_date: Date | string;
}

export interface IUserBookingRow extends QueryResultRow {
  id: number;
  tickets_booked: number;
  total_price: string | number;
  status: TBookingStatus;
  created_at: Date | string;
  event_id: number;
  event_title: string;
  event_date: Date | string;
  event_location: string;
}

export interface IUserBookingEventResponse {
  id: number;
  title: string;
  date: string;
  location: string;
}

export interface IUserBookingResponse {
  id: number;
  event: IUserBookingEventResponse;
  tickets_booked: number;
  total_price: string;
  status: TBookingStatus;
  created_at: string;
}

export type TBookingCreationResult =
  | { outcome: "created"; booking: IBookingRow }
  | { outcome: "event_not_found" }
  | { outcome: "insufficient_seats" };

export type TBookingCancellationResult =
  | { outcome: "cancelled"; booking: IBookingRow }
  | { outcome: "not_found" }
  | { outcome: "forbidden" }
  | { outcome: "already_cancelled" }
  | { outcome: "event_passed" };
