import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express, type Request, type Response } from "express";
import config from "./config/env";
import { COMMON_MESSAGE } from "./constants";
import globalErrorHandler from "./middleware/error.middleware";
import notFoundHandler from "./middleware/not-found.middleware";
import authRouter from "./modules/auth/auth.route";
import bookingRouter from "./modules/booking/booking.route";
import eventRouter from "./modules/event/event.route";

const app: Express = express();

app.disable("x-powered-by");
app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded());

app.get("/", (_req: Request, res: Response) => {
  res.send(COMMON_MESSAGE.appName);
});

app.use(`${config.apiVersion}/auth`, authRouter);
app.use(`${config.apiVersion}/events`, eventRouter);
app.use(`${config.apiVersion}/bookings`, bookingRouter);

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
