"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseBuilder = void 0;
;
class ResponseBuilder {
    static success(status, message, data) {
        return { status, message, data };
    }
    static error(status, message, errors) {
        return { status, message, errors };
    }
}
exports.ResponseBuilder = ResponseBuilder;
;
