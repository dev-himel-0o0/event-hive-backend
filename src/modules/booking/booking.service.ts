import { BOOKING_STATUS } from "../../constants";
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

const EVENT_NOT_FOUND_MESSAGE = "Event not found";
const OWN_EVENT_MESSAGE = "Organizers cannot book their own events";
const EVENT_PASSED_MESSAGE = "Event has already passed";
const INSUFFICIENT_SEATS_MESSAGE =
  "Insufficient available seats for this event";
const BOOKING_NOT_FOUND_MESSAGE = "Booking not found";
const BOOKING_FORBIDDEN_MESSAGE = "You are not allowed to cancel this booking";
const BOOKING_ALREADY_CANCELLED_MESSAGE = "Booking is already cancelled";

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
    throw new AppError(404, EVENT_NOT_FOUND_MESSAGE);
  }

  if (event.organizer_id === user.id) {
    throw new AppError(403, OWN_EVENT_MESSAGE);
  }

  if (new Date(event.date).getTime() < Date.now()) {
    throw new AppError(400, EVENT_PASSED_MESSAGE);
  }

  if (event.available_seats < payload.tickets_booked) {
    throw new AppError(400, INSUFFICIENT_SEATS_MESSAGE);
  }

  const result = await bookingRepository.createWithSeatReservation(
    payload.event_id,
    user.id,
    payload.tickets_booked,
  );

  if (result.outcome === "event_not_found") {
    throw new AppError(404, EVENT_NOT_FOUND_MESSAGE);
  }

  if (result.outcome === "insufficient_seats") {
    throw new AppError(400, INSUFFICIENT_SEATS_MESSAGE);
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
    throw new AppError(404, BOOKING_NOT_FOUND_MESSAGE);
  }

  if (booking.attendee_id !== user.id) {
    throw new AppError(403, BOOKING_FORBIDDEN_MESSAGE);
  }

  if (booking.status === BOOKING_STATUS.cancelled) {
    throw new AppError(409, BOOKING_ALREADY_CANCELLED_MESSAGE);
  }

  if (new Date(booking.event_date).getTime() < Date.now()) {
    throw new AppError(400, EVENT_PASSED_MESSAGE);
  }

  const result = await bookingRepository.cancelWithSeatRestoration(
    bookingId,
    user.id,
  );

  if (result.outcome === "not_found") {
    throw new AppError(404, BOOKING_NOT_FOUND_MESSAGE);
  }

  if (result.outcome === "forbidden") {
    throw new AppError(403, BOOKING_FORBIDDEN_MESSAGE);
  }

  if (result.outcome === "already_cancelled") {
    throw new AppError(409, BOOKING_ALREADY_CANCELLED_MESSAGE);
  }

  if (result.outcome === "event_passed") {
    throw new AppError(400, EVENT_PASSED_MESSAGE);
  }

  return toBookingResponse(result.booking);
};

const bookingService = {
  createBooking,
  getUserBookings,
  cancelBooking,
};

export default bookingService;
