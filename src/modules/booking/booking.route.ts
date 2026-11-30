import type { Router } from "express";
import express from "express";
import authenticate from "../../middleware/auth.middleware";
import validate from "../../middleware/validate.middleware";
import bookingController from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

const bookingRouter: Router = express.Router();

bookingRouter.get("/", authenticate, bookingController.getUserBookings);

bookingRouter.post(
  "/",
  authenticate,
  validate({ body: createBookingSchema }),
  bookingController.createBooking,
);

export default bookingRouter;
