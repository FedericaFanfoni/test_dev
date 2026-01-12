import { z } from "zod";
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    name: z.ZodString;
}, z.core.$strip>;
export declare const activateSchema: z.ZodObject<{
    token: z.ZodString;
}, z.core.$strip>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
export declare const otpSchema: z.ZodObject<{
    challengeId: z.ZodString;
    otp: z.ZodString;
}, z.core.$strip>;
