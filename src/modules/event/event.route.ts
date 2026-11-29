import type { Router } from "express";
import express from "express";
import { USER_ROLE } from "../../constants";
import authenticate from "../../middleware/auth.middleware";
import authorize from "../../middleware/role.middleware";
import validate from "../../middleware/validate.middleware";
import eventController from "./event.controller";
import {
  createEventSchema,
  getAllEventsQuerySchema,
  getEventByIdParamsSchema,
} from "./event.validation";

const eventRouter: Router = express.Router();

eventRouter.get(
  "/",
  validate({ query: getAllEventsQuerySchema }),
  eventController.getAllEvents,
);

eventRouter.get(
  "/:id",
  validate({ params: getEventByIdParamsSchema }),
  eventController.getEventById,
);

eventRouter.post(
  "/",
  authenticate,
  authorize([USER_ROLE.organizer], "Caller is not an organizer"),
  validate({ body: createEventSchema }),
  eventController.createEvent,
);

export default eventRouter;
