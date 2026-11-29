import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env";
import { AUTH_MESSAGE, USER_ROLES } from "../constants";
import type { IJwtPayload, TRole } from "../types";
import { AppError } from "../utils/app-error";

const isRole = (value: unknown): value is TRole =>
  typeof value === "string" &&
  (USER_ROLES as readonly string[]).includes(value);

const extractToken = (authorizationHeader: string | undefined): string => {
  if (typeof authorizationHeader !== "string") {
    throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
  }

  const header = authorizationHeader.trim();

  if (!header) {
    throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
  }

  const bearerMatch = /^Bearer\s+(.+)$/i.exec(header);
  const token = (bearerMatch?.[1] ?? header).trim();

  if (!token) {
    throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
  }

  return token;
};

const authenticate: RequestHandler = (req, _res, next) => {
  try {
    const token = extractToken(req.headers.authorization);
    const decoded = jwt.verify(token, config.jwtSecret, {
      algorithms: ["HS256"],
    });

    if (typeof decoded !== "object" || decoded === null) {
      throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
    }

    const { id, role } = decoded as Partial<IJwtPayload>;

    if (
      typeof id !== "number" ||
      !Number.isInteger(id) ||
      id <= 0 ||
      !isRole(role)
    ) {
      throw new AppError(401, AUTH_MESSAGE.missingOrInvalidToken);
    }

    req.user = { id, role };
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    if (error instanceof jwt.TokenExpiredError) {
      next(new AppError(401, AUTH_MESSAGE.tokenExpired));
      return;
    }

    next(new AppError(401, AUTH_MESSAGE.missingOrInvalidToken));
  }
};

export default authenticate;
