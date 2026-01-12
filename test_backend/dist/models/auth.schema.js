"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logoutSchema = exports.otpSchema = exports.activateSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
const messages_1 = require("../utils/messages");
const regex_1 = require("../utils/regex");
exports.registerSchema = zod_1.z.object({
    email: zod_1.z
        .string()
        .regex(regex_1.EMAIL_REGEX, messages_1.Messages.EMAIL_INVALID),
    password: zod_1.z
        .string()
        .regex(regex_1.PASSWORD_REGEX, "La password deve contenere almeno 8 caratteri, una lettera e un numero"),
    name: zod_1.z
        .string()
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z
        .string()
        .regex(regex_1.EMAIL_REGEX, messages_1.Messages.EMAIL_INVALID),
    password: zod_1.z
        .string()
        .regex(regex_1.PASSWORD_REGEX, "La password deve contenere almeno 8 caratteri, una lettera e un numero")
});
exports.activateSchema = zod_1.z.object({
    token: zod_1.z
        .string()
        .regex(regex_1.TOKEN_REGEX, messages_1.Messages.TOKEN_INVALID),
});
exports.otpSchema = zod_1.z.object({
    email: zod_1.z
        .string()
        .regex(regex_1.EMAIL_REGEX, messages_1.Messages.EMAIL_INVALID),
    otp: zod_1.z
        .string()
        .regex(regex_1.OTP_REGEX, messages_1.Messages.OTP_INVALID)
});
exports.logoutSchema = zod_1.z.object({
    token: zod_1.z
        .string()
        .regex(regex_1.TOKEN_REGEX, messages_1.Messages.TOKEN_INVALID),
});
