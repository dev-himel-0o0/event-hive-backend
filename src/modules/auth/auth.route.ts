import type { Router } from "express";
import express from "express";
import validate from "../../middleware/validate.middleware";
import authController from "./auth.controller";
import { loginSchema, signupSchema } from "./auth.validation";

const authRouter: Router = express.Router();

authRouter.post(
  "/signup",
  validate({ body: signupSchema }),
  authController.signup,
);

authRouter.post(
  "/login",
  validate({ body: loginSchema }),
  authController.login,
);

export default authRouter;
