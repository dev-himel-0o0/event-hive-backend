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

// Prices are handled as integer minor units (hundredths of a Taka)
// to keep money calculations exact.
const MAX_BOOKING_TOTAL_PRICE_IN_MINOR_UNITS = 9_999_999_999;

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

  const priceInMinorUnits = Math.round(Number(event.price) * 100);

  if (
    priceInMinorUnits > 0 &&
    payload.tickets_booked >
      Math.floor(MAX_BOOKING_TOTAL_PRICE_IN_MINOR_UNITS / priceInMinorUnits)
  ) {
    throw new AppError(400, BOOKING_MESSAGE.totalPriceTooLarge);
  }

  const totalPriceInMinorUnits = priceInMinorUnits * payload.tickets_booked;
  const totalPrice = (totalPriceInMinorUnits / 100).toFixed(2);

  const booking = await bookingRepository.create({
    event_id: payload.event_id,
    attendee_id: user.id,
    tickets_booked: payload.tickets_booked,
    total_price: totalPrice,
  });

  return toBookingResponse(booking);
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

  const cancelledBooking = await bookingRepository.cancel(
    bookingId,
    booking.event_id,
    booking.tickets_booked,
  );

  return toBookingResponse(cancelledBooking);
};

const bookingService = {
  createBooking,
  getUserBookings,
  cancelBooking,
};

export default bookingService;
