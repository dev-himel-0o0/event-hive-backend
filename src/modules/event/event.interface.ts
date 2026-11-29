import type { QueryResultRow } from "pg";

export interface ICreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export interface ICreateEventInput extends ICreateEventPayload {
  organizer_id: number;
}

export interface IGetAllEventsQuery {
  search?: string;
}

export interface IUpdateEventPayload {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

export interface IUpdateEventInput extends IUpdateEventPayload {
  available_seats?: number;
}

export interface IEventRow extends QueryResultRow {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date | string;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string | number;
  organizer_id: number;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface IEventWithOrganizerRow extends IEventRow {
  organizer_user_id: number;
  organizer_name: string;
  organizer_email: string;
}

export interface IEventOrganizerResponse {
  id: number;
  name: string;
  email: string;
}

export interface IEventResponse {
  id: number;
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: string;
  updated_at: string;
}

export interface IEventDetailsResponse extends IEventResponse {
  organizer: IEventOrganizerResponse;
}
