import type { Request, Response } from "express";
import {
  AUTH_MESSAGE,
  BOOKING_MESSAGE,
  COMMON_MESSAGE,
} from "../../constants";
import { AppError } from "../../utils/app-error";
import responseHandler from "../../utils/response-handler";
import type { ICreateBookingPayload } from "./booking.interface";
import bookingService from "./booking.service";

const createBooking = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
  }

  const booking = await bookingService.createBooking(
    req.body as ICreateBookingPayload,
    req.user,
  );

  return responseHandler(res, {
    statusCode: 201,
    message: BOOKING_MESSAGE.createSuccess,
    data: booking,
  });
};

const getUserBookings = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
  }

  const bookings = await bookingService.getUserBookings(req.user.id);

  return responseHandler(res, {
    statusCode: 200,
    message: COMMON_MESSAGE.bookingListSuccess,
    data: bookings,
  });
};

const cancelBooking = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
  }

  const booking = await bookingService.cancelBooking(
    Number(req.params.id),
    req.user,
  );

  return responseHandler(res, {
    statusCode: 200,
    message: BOOKING_MESSAGE.cancelSuccess,
    data: booking,
  });
};

const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};

export default bookingController;
