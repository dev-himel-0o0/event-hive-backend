import type { Request, Response } from "express";
import { AUTH_MESSAGE, COMMON_MESSAGE } from "../../constants";
import { AppError } from "../../utils/app-error";
import responseHandler from "../../utils/response-handler";
import type {
  ICreateEventPayload,
  IEventWithOrganizerRow,
  IGetAllEventsQuery,
  IUpdateEventPayload,
} from "./event.interface";
import eventService from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
  }

  const event = await eventService.createEvent(
    req.body as ICreateEventPayload,
    req.user.id,
  );

  return responseHandler(res, {
    statusCode: 201,
    message: COMMON_MESSAGE.eventCreateSuccess,
    data: event,
  });
};

const getAllEvents = async (_req: Request, res: Response) => {
  const { search } = res.locals.query as IGetAllEventsQuery;
  const events = await eventService.getAllEvents(search);

  return responseHandler(res, {
    statusCode: 200,
    message: COMMON_MESSAGE.eventListSuccess,
    data: events,
  });
};

const getEventById = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const event = await eventService.getEventById(id);

  return responseHandler(res, {
    statusCode: 200,
    message: COMMON_MESSAGE.eventGetSuccess,
    data: event,
  });
};

const updateEvent = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
  }

  const id = Number(req.params.id);
  const event = await eventService.updateEvent(
    id,
    req.body as IUpdateEventPayload,
    req.user,
    res.locals.event as IEventWithOrganizerRow | undefined,
  );

  return responseHandler(res, {
    statusCode: 200,
    message: COMMON_MESSAGE.eventUpdateSuccess,
    data: event,
  });
};

const deleteEvent = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
  }

  const id = Number(req.params.id);
  await eventService.deleteEvent(
    id,
    req.user,
    res.locals.event as IEventWithOrganizerRow | undefined,
  );

  return responseHandler(res, {
    statusCode: 200,
    message: COMMON_MESSAGE.eventDeleteSuccess,
    data: null,
  });
};

const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};

export default eventController;
