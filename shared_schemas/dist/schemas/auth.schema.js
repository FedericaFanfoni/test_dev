import { z } from "zod";
import { Messages, EMAIL_REGEX, OTP_REGEX, PASSWORD_REGEX, TOKEN_REGEX } from "../utils/index.js";
export const registerSchema = z.object({
    email: z
        .string()
        .min(1, { message: Messages.EMAIL_REQUIRED })
        .regex(EMAIL_REGEX, { message: Messages.EMAIL_INVALID }),
    password: z
        .string()
        .regex(PASSWORD_REGEX, { message: Messages.PASSWORD_INVALID }),
    name: z.string().min(1, { message: Messages.NAME_REQUIRED }),
});
export const activateSchema = z.object({
    token: z.string().regex(TOKEN_REGEX, Messages.TOKEN_INVALID),
});
export const loginSchema = z.object({
    email: z
        .string()
        .min(1, { message: Messages.EMAIL_REQUIRED })
        .regex(EMAIL_REGEX, { message: Messages.EMAIL_INVALID }),
    password: z
        .string()
        .min(1, { message: Messages.PASSWORD_REQUIRED })
        .regex(PASSWORD_REGEX, { message: Messages.PASSWORD_INVALID }),
});
export const otpSchema = z.object({
    challengeId: z
        .string(),
    otp: z
        .string()
        .min(1, { message: Messages.OTP_REQUIRED })
        .regex(OTP_REGEX, { message: Messages.OTP_INVALID }),
});
