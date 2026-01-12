"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBodyRequest = void 0;
const zod_1 = require("zod");
const httpResponse_1 = require("../utils/httpResponse");
const messages_1 = require("../utils/messages");
const sendResponse_1 = require("../utils/sendResponse");
const validateBodyRequest = (schema) => (req, res, next) => {
    try {
        req.body = schema.parse(req.body);
        return next();
    }
    catch (err) {
        if (err instanceof zod_1.ZodError) {
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(400, messages_1.Messages.VALIDATION_ERROR, err.issues.map(issue => ({
                field: issue.path.join("."),
                message: issue.message,
            }))));
        }
        return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(500, messages_1.Messages.SERVER_ERROR));
    }
};
exports.validateBodyRequest = validateBodyRequest;
