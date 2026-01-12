"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadProfileImageSchema = exports.emailSchema = void 0;
const zod_1 = require("zod");
const messages_1 = require("../utils/messages");
const regex_1 = require("../utils/regex");
exports.emailSchema = zod_1.z.object({
    email: zod_1.z
        .string()
        .regex(regex_1.EMAIL_REGEX, messages_1.Messages.EMAIL_INVALID),
});
exports.uploadProfileImageSchema = zod_1.z.object({});
