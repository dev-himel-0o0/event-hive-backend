import { z } from "zod";
import {
  AUTH_VALIDATION_MESSAGE,
  USER_ROLE,
  USER_ROLES,
} from "../../constants";

export const loginSchema = z.object({
  email: z
    .string({ error: AUTH_VALIDATION_MESSAGE.emailRequired })
    .trim()
    .pipe(z.email(AUTH_VALIDATION_MESSAGE.invalidEmail)),
  password: z
    .string({ error: AUTH_VALIDATION_MESSAGE.passwordRequired })
    .min(1, AUTH_VALIDATION_MESSAGE.passwordRequired),
});

export const signupSchema = z.object({
  name: z
    .string({ error: AUTH_VALIDATION_MESSAGE.nameRequired })
    .trim()
    .min(1, AUTH_VALIDATION_MESSAGE.nameRequired),
  email: z
    .string({ error: AUTH_VALIDATION_MESSAGE.emailRequired })
    .trim()
    .pipe(z.email(AUTH_VALIDATION_MESSAGE.invalidEmail)),
  password: z
    .string({ error: AUTH_VALIDATION_MESSAGE.passwordRequired })
    .min(1, AUTH_VALIDATION_MESSAGE.passwordRequired),
  role: z
    .enum(USER_ROLES, { error: AUTH_VALIDATION_MESSAGE.invalidRole })
    .default(USER_ROLE.attendee),
});
