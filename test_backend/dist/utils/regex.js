"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OTP_REGEX = exports.TOKEN_REGEX = exports.PASSWORD_REGEX = exports.EMAIL_REGEX = void 0;
exports.EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
exports.PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-={}\[\]|:;"'<>,.?/]{8,}$/;
exports.TOKEN_REGEX = /^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/;
exports.OTP_REGEX = /^\d{6}$/;
