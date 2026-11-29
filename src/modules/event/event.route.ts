import type { Router } from "express";
import express from "express";
import authenticate from "../../middleware/auth.middleware";
import authorize from "../../middleware/role.middleware";
import validate from "../../middleware/validate.middleware";
import { USER_ROLE } from "../../constants";
import eventController from "./event.controller";
import {
  createEventSchema,
  getAllEventsQuerySchema,
} from "./event.validation";

const eventRouter: Router = express.Router();

eventRouter.get(
  "/",
  validate({ query: getAllEventsQuerySchema }),
  eventController.getAllEvents,
);

eventRouter.post(
  "/",
  authenticate,
  authorize([USER_ROLE.organizer], "Caller is not an organizer"),
  validate({ body: createEventSchema }),
  eventController.createEvent,
);

export default eventRouter;
