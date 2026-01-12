"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalServerError = exports.ForbiddenError = exports.NotFoundError = exports.UnauthorizedError = exports.BadRequestError = exports.ConflictError = void 0;
const HttpError_1 = require("./HttpError");
class ConflictError extends HttpError_1.HttpError {
    constructor(message = "Conflict", details) {
        super(409, message, details);
    }
}
exports.ConflictError = ConflictError;
;
class BadRequestError extends HttpError_1.HttpError {
    constructor(message = "Bad Request", details) {
        super(400, message, details);
    }
}
exports.BadRequestError = BadRequestError;
;
class UnauthorizedError extends HttpError_1.HttpError {
    constructor(message = "Unauthorized", details) {
        super(401, message, details);
    }
}
exports.UnauthorizedError = UnauthorizedError;
;
class NotFoundError extends HttpError_1.HttpError {
    constructor(message = "Not Found", details) {
        super(404, message, details);
    }
}
exports.NotFoundError = NotFoundError;
;
class ForbiddenError extends HttpError_1.HttpError {
    constructor(message = "Forbidden", details) {
        super(403, message, details);
    }
}
exports.ForbiddenError = ForbiddenError;
;
class InternalServerError extends HttpError_1.HttpError {
    constructor(message = "Internal Server Error", details) {
        super(500, message, details);
    }
}
exports.InternalServerError = InternalServerError;
;
