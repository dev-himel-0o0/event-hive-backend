import type { Router } from "express";
import express from "express";
import {
  AUTHORIZATION_MESSAGE,
  COMMON_MESSAGE,
  USER_ROLE,
} from "../../constants";
import authenticate from "../../middleware/auth.middleware";
import authorize from "../../middleware/role.middleware";
import validate from "../../middleware/validate.middleware";
import eventController from "./event.controller";
import authorizeEventOwner from "./event.middleware";
import {
  createEventSchema,
  eventIdParamsSchema,
  getAllEventsQuerySchema,
  updateEventSchema,
} from "./event.validation";

const eventRouter: Router = express.Router();

eventRouter.get(
  "/",
  validate({ query: getAllEventsQuerySchema }),
  eventController.getAllEvents,
);

eventRouter.get(
  "/:id",
  validate({ params: eventIdParamsSchema }),
  eventController.getEventById,
);

eventRouter.patch(
  "/:id",
  authenticate,
  authorize([USER_ROLE.organizer], COMMON_MESSAGE.eventUpdateForbidden),
  validate({ params: eventIdParamsSchema }),
  authorizeEventOwner(COMMON_MESSAGE.eventUpdateForbidden),
  validate({ body: updateEventSchema }),
  eventController.updateEvent,
);

eventRouter.delete(
  "/:id",
  authenticate,
  authorize([USER_ROLE.organizer], COMMON_MESSAGE.eventDeleteForbidden),
  validate({ params: eventIdParamsSchema }),
  authorizeEventOwner(COMMON_MESSAGE.eventDeleteForbidden),
  eventController.deleteEvent,
);

eventRouter.post(
  "/",
  authenticate,
  authorize([USER_ROLE.organizer], AUTHORIZATION_MESSAGE.organizerOnly),
  validate({ body: createEventSchema }),
  eventController.createEvent,
);

export default eventRouter;
