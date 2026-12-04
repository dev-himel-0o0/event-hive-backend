import { COMMON_MESSAGE, EVENT_MESSAGE, USER_ROLE } from "../../constants";
import type { IJwtPayload } from "../../types";
import { AppError } from "../../utils/app-error";
import type {
  ICreateEventPayload,
  IEventDetailsResponse,
  IEventResponse,
  IEventRow,
  IEventWithOrganizerRow,
  IUpdateEventPayload,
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
    throw new AppError(404, COMMON_MESSAGE.eventNotFound);
  }

  return toEventDetailsResponse(event);
};

const updateEvent = async (
  id: number,
  payload: IUpdateEventPayload,
  user: IJwtPayload,
  event?: IEventWithOrganizerRow,
): Promise<IEventResponse> => {
  const existingEvent = event ?? (await eventRepository.findById(id));

  if (!existingEvent) {
    throw new AppError(404, COMMON_MESSAGE.eventNotFound);
  }

  if (
    user.role !== USER_ROLE.organizer ||
    existingEvent.organizer_id !== user.id
  ) {
    throw new AppError(403, COMMON_MESSAGE.eventUpdateForbidden);
  }

  let availableSeats: number | undefined;

  if (payload.total_seats !== undefined) {
    const soldTickets = await eventRepository.sumConfirmedTickets(id);
    availableSeats = payload.total_seats - soldTickets;

    if (availableSeats < 0) {
      throw new AppError(400, EVENT_MESSAGE.seatsLessThanSold);
    }
  }

  const updatedEvent = await eventRepository.updateById(id, {
    ...payload,
    ...(payload.date !== undefined
      ? { date: new Date(payload.date).toISOString() }
      : {}),
    ...(availableSeats !== undefined
      ? { available_seats: availableSeats }
      : {}),
  });

  if (!updatedEvent) {
    throw new AppError(404, COMMON_MESSAGE.eventNotFound);
  }

  return toEventResponse(updatedEvent);
};

const deleteEvent = async (
  id: number,
  user: IJwtPayload,
  event?: IEventWithOrganizerRow,
): Promise<void> => {
  const existingEvent = event ?? (await eventRepository.findById(id));

  if (!existingEvent) {
    throw new AppError(404, COMMON_MESSAGE.eventNotFound);
  }

  if (
    user.role !== USER_ROLE.organizer ||
    existingEvent.organizer_id !== user.id
  ) {
    throw new AppError(403, COMMON_MESSAGE.eventDeleteForbidden);
  }

  const isDeleted = await eventRepository.deleteIfNoConfirmedBookings(id);

  if (!isDeleted) {
    const hasConfirmedBookings = await eventRepository.hasConfirmedBookings(id);

    if (hasConfirmedBookings) {
      throw new AppError(400, EVENT_MESSAGE.hasConfirmedBookings);
    }

    throw new AppError(404, COMMON_MESSAGE.eventNotFound);
  }
};

const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};

export default eventService;
