import type { Request, Response } from "express";
import { AUTH_MESSAGE } from "../../constants";
import responseHandler from "../../utils/response-handler";
import type { ILoginPayload, ISignupPayload } from "./auth.interface";
import authService from "./auth.service";

const signup = async (req: Request, res: Response) => {
  const user = await authService.signup(req.body as ISignupPayload);

  return responseHandler(res, {
    statusCode: 201,
    message: AUTH_MESSAGE.signupSuccess,
    data: user,
  });
};

const login = async (req: Request, res: Response) => {
  const result = await authService.login(req.body as ILoginPayload);

  return responseHandler(res, {
    statusCode: 200,
    message: AUTH_MESSAGE.loginSuccess,
    data: result,
  });
};

const authController = {
  signup,
  login,
};

export default authController;
