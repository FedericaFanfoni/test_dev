import { z } from "zod";
import { registerSchema, loginSchema, otpSchema as verifySchema } from "@/schemas/auth.schema";

export const otpSchema = z.object({
    otp: z
        .string()
        .min(1, { message: "OTP is required"})
        .regex(/^\d{6}$/, { message: "Invalid Otp"})
});

export type SignupInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
export type VerifyRequest = z.infer<typeof verifySchema>;