import type { RequestHandler } from "express";
import { AUTH_MESSAGE } from "../constants";
import type { TRole } from "../types";
import { AppError } from "../utils/app-error";

const authorize = (
  allowedRoles: readonly TRole[],
  forbiddenMessage: string,
): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) {
      next(new AppError(401, AUTH_MESSAGE.missingOrInvalidToken));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError(403, forbiddenMessage));
      return;
    }

    next();
  };

export default authorize;
