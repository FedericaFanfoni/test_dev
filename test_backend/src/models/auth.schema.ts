import { z } from "zod";
import { Messages } from "../utils/messages";
import {
  registerSchema,
  loginSchema,
  otpSchema,
  TOKEN_REGEX,
} from "shared-schemas";

export type RegisterDto = z.infer<typeof registerSchema>;

export type LoginDto = z.infer<typeof loginSchema>;

export const activateSchema = z.object({
  token: z.string().regex(TOKEN_REGEX, Messages.TOKEN_INVALID),
});

export type ActivateDto = z.infer<typeof activateSchema>;

export type OtpDto = z.infer<typeof otpSchema>;

export const logoutSchema = z.object({
  token: z.string().regex(TOKEN_REGEX, Messages.TOKEN_INVALID),
});

export type LogoutDto = z.infer<typeof logoutSchema>;
