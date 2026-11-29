import { AppError } from "../../utils/app-error";
import type {
  ICreateEventPayload,
  IEventDetailsResponse,
  IEventResponse,
  IEventRow,
  IEventWithOrganizerRow,
} from "./event.interface";
import eventRepository from "./event.repository";

const toIsoString = (value: Date | string): string =>
  value instanceof Date ? value.toISOString() : new Date(value).toISOString();

const toPriceString = (value: string | number): string =>
  Number(value).toFixed(2);

const toEventResponse = (event: IEventRow): IEventResponse => ({
  id: event.id,
  title: event.title,
  description: event.description,
  category: event.category,
  date: toIsoString(event.date),
  location: event.location,
  total_seats: event.total_seats,
  available_seats: event.available_seats,
  price: toPriceString(event.price),
  organizer_id: event.organizer_id,
  created_at: toIsoString(event.created_at),
  updated_at: toIsoString(event.updated_at),
});

const toEventDetailsResponse = (
  event: IEventWithOrganizerRow,
): IEventDetailsResponse => {
  const { created_at, updated_at, ...eventFields } = toEventResponse(event);

  return {
    ...eventFields,
    organizer: {
      id: event.organizer_user_id,
      name: event.organizer_name,
      email: event.organizer_email,
    },
    created_at,
    updated_at,
  };
};

const createEvent = async (
  payload: ICreateEventPayload,
  organizerId: number,
): Promise<IEventResponse> => {
  const event = await eventRepository.create({
    title: payload.title,
    description: payload.description,
    category: payload.category,
    date: new Date(payload.date).toISOString(),
    location: payload.location,
    total_seats: payload.total_seats,
    price: payload.price,
    organizer_id: organizerId,
  });

  return toEventResponse(event);
};

const getAllEvents = async (search?: string): Promise<IEventResponse[]> => {
  const normalizedSearch = search?.trim();
  const events = await eventRepository.findAll(normalizedSearch);

  return events.map(toEventResponse);
};

const getEventById = async (id: number): Promise<IEventDetailsResponse> => {
  const event = await eventRepository.findById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return toEventDetailsResponse(event);
};

const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
};

export default eventService;
