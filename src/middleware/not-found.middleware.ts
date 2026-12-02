import type { RequestHandler } from "express";
import { COMMON_MESSAGE } from "../constants";
import { AppError } from "../utils/app-error";

const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new AppError(404, COMMON_MESSAGE.routeNotFound));
};

export default notFoundHandler;
