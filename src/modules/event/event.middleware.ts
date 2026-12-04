import type { RequestHandler } from "express";
import {
  AUTH_MESSAGE,
  COMMON_MESSAGE,
  USER_ROLE,
} from "../../constants";
import { AppError } from "../../utils/app-error";
import eventRepository from "./event.repository";

const authorizeEventOwner = (
  forbiddenMessage: string,
): RequestHandler => async (req, res, next) => {
  if (!req.user) {
    throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
  }

  const id = Number(req.params.id);
  const event = await eventRepository.findById(id);

  if (!event) {
    throw new AppError(404, COMMON_MESSAGE.eventNotFound);
  }

  if (
    req.user.role !== USER_ROLE.organizer ||
    event.organizer_id !== req.user.id
  ) {
    throw new AppError(403, forbiddenMessage);
  }

  res.locals.event = event;
  next();
};

export default authorizeEventOwner;
