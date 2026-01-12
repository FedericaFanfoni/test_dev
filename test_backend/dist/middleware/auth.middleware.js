"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authGuard = void 0;
const httpResponse_1 = require("../utils/httpResponse");
const jwt_1 = require("../utils/jwt");
const messages_1 = require("../utils/messages");
const sendResponse_1 = require("../utils/sendResponse");
const authGuard = (req, res, next) => {
    const header = req.headers.authorization;
    if (!header) {
        return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(401, messages_1.Messages.TOKEN_MISSING));
    }
    const token = header.split(" ")[1];
    try {
        const decoded = (0, jwt_1.verifyToken)(token);
        req.user = decoded;
        next();
    }
    catch {
        return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(401, messages_1.Messages.TOKEN_INVALID));
    }
};
exports.authGuard = authGuard;
