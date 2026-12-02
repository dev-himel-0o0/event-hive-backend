import * as bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../../config/env";
import { AUTH_MESSAGE } from "../../constants";
import type { IJwtPayload } from "../../types";
import { AppError } from "../../utils/app-error";
import type {
  ILoginPayload,
  ILoginResponse,
  ISignupPayload,
  IUserResponse,
} from "./auth.interface";
import authRepository from "./auth.repository";

const SALT_ROUNDS = 10;

const signup = async (payload: ISignupPayload): Promise<IUserResponse> => {
  const { name, email, password, role } = payload;
  const existingUser = await authRepository.findByEmail(email);

  if (existingUser) {
    throw new AppError(409, AUTH_MESSAGE.emailAlreadyRegistered);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await authRepository.create({
    name: name,
    email: email,
    password: hashedPassword,
    role: role,
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at.toISOString(),
    updated_at: user.updated_at.toISOString(),
  };
};

const login = async (payload: ILoginPayload): Promise<ILoginResponse> => {
  const { email, password } = payload;
  const user = await authRepository.findByEmail(email);

  if (!user) {
    throw new AppError(401, AUTH_MESSAGE.invalidCredentials);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError(401, AUTH_MESSAGE.invalidCredentials);
  }

  const jwtPayload: IJwtPayload = {
    id: user.id,
    role: user.role,
  };

  const token = jwt.sign(jwtPayload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as NonNullable<SignOptions["expiresIn"]>,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

const authService = {
  signup,
  login,
};

export default authService;
