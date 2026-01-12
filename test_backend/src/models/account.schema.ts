import { z } from "zod";
import { Messages } from "../utils/messages";
import { EMAIL_REGEX } from "../utils/regex";

export const emailSchema = z.object({
    email: z
        .string()
        .regex(EMAIL_REGEX, Messages.EMAIL_INVALID),

});

export type EmailDto = z.infer<typeof emailSchema>;

export const uploadProfileImageSchema = z.object({});

export type UploadProfileImageDto = z.infer<typeof uploadProfileImageSchema>;