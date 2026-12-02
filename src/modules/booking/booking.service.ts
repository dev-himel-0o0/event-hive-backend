import {
  BOOKING_MESSAGE,
  BOOKING_STATUS,
  COMMON_MESSAGE,
} from "../../constants";
import type { IJwtPayload } from "../../types";
import { AppError } from "../../utils/app-error";
import type {
  IBookingResponse,
  IBookingRow,
  ICreateBookingPayload,
  IUserBookingResponse,
  IUserBookingRow,
} from "./booking.interface";
import bookingRepository from "./booking.repository";

const toIsoString = (value: Date | string): string =>
  value instanceof Date ? value.toISOString() : new Date(value).toISOString();

const toBookingResponse = (booking: IBookingRow): IBookingResponse => ({
  id: booking.id,
  event_id: booking.event_id,
  attendee_id: booking.attendee_id,
  tickets_booked: booking.tickets_booked,
  total_price: Number(booking.total_price).toFixed(2),
  status: booking.status,
  created_at: toIsoString(booking.created_at),
  updated_at: toIsoString(booking.updated_at),
});

const toUserBookingResponse = (
  booking: IUserBookingRow,
): IUserBookingResponse => ({
  id: booking.id,
  event: {
    id: booking.event_id,
    title: booking.event_title,
    date: toIsoString(booking.event_date),
    location: booking.event_location,
  },
  tickets_booked: booking.tickets_booked,
  total_price: Number(booking.total_price).toFixed(2),
  status: booking.status,
  created_at: toIsoString(booking.created_at),
});

const createBooking = async (
  payload: ICreateBookingPayload,
  user: IJwtPayload,
): Promise<IBookingResponse> => {
  const event = await bookingRepository.findEventById(payload.event_id);

  if (!event) {
    throw new AppError(404, COMMON_MESSAGE.eventNotFound);
  }

  if (event.organizer_id === user.id) {
    throw new AppError(403, BOOKING_MESSAGE.ownEvent);
  }

  if (new Date(event.date).getTime() < Date.now()) {
    throw new AppError(400, BOOKING_MESSAGE.eventPassed);
  }

  if (event.available_seats < payload.tickets_booked) {
    throw new AppError(400, BOOKING_MESSAGE.insufficientSeats);
  }

  const result = await bookingRepository.createWithSeatReservation(
    payload.event_id,
    user.id,
    payload.tickets_booked,
  );

  if (result.outcome === "event_not_found") {
    throw new AppError(404, COMMON_MESSAGE.eventNotFound);
  }

  if (result.outcome === "insufficient_seats") {
    throw new AppError(400, BOOKING_MESSAGE.insufficientSeats);
  }

  return toBookingResponse(result.booking);
};

const getUserBookings = async (
  userId: number,
): Promise<IUserBookingResponse[]> => {
  const bookings = await bookingRepository.findAllByAttendeeId(userId);

  return bookings.map(toUserBookingResponse);
};

const cancelBooking = async (
  bookingId: number,
  user: IJwtPayload,
): Promise<IBookingResponse> => {
  const booking = await bookingRepository.findById(bookingId);

  if (!booking) {
    throw new AppError(404, COMMON_MESSAGE.bookingNotFound);
  }

  if (booking.attendee_id !== user.id) {
    throw new AppError(403, COMMON_MESSAGE.bookingCancelForbidden);
  }

  if (booking.status === BOOKING_STATUS.cancelled) {
    throw new AppError(409, BOOKING_MESSAGE.alreadyCancelled);
  }

  if (new Date(booking.event_date).getTime() < Date.now()) {
    throw new AppError(400, BOOKING_MESSAGE.eventPassed);
  }

  const result = await bookingRepository.cancelWithSeatRestoration(
    bookingId,
    user.id,
  );

  if (result.outcome === "not_found") {
    throw new AppError(404, COMMON_MESSAGE.bookingNotFound);
  }

  if (result.outcome === "forbidden") {
    throw new AppError(403, COMMON_MESSAGE.bookingCancelForbidden);
  }

  if (result.outcome === "already_cancelled") {
    throw new AppError(409, BOOKING_MESSAGE.alreadyCancelled);
  }

  if (result.outcome === "event_passed") {
    throw new AppError(400, BOOKING_MESSAGE.eventPassed);
  }

  return toBookingResponse(result.booking);
};

const bookingService = {
  createBooking,
  getUserBookings,
  cancelBooking,
};

export default bookingService;
