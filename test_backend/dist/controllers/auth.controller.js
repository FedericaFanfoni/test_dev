"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const HttpError_1 = require("../errors/HttpError");
const auth_service_1 = require("../services/auth.service");
const httpResponse_1 = require("../utils/httpResponse");
const jwt_1 = require("../utils/jwt");
const messages_1 = require("../utils/messages");
const sendResponse_1 = require("../utils/sendResponse");
exports.authController = {
    register: async (req, res) => {
        try {
            const { email, password, name } = req.body;
            await auth_service_1.authService.register(email, password, name);
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.success(201, messages_1.Messages.REGISTER_OK));
        }
        catch (err) {
            if (err instanceof HttpError_1.HttpError) {
                return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(err.status, err.message, err.details));
            }
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(500, messages_1.Messages.SERVER_ERROR, err));
        }
    },
    activate: async (req, res) => {
        const token = req.query.token;
        if (!token) {
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(400, messages_1.Messages.TOKEN_NOT_FOUND));
        }
        try {
            const payload = (0, jwt_1.verifyToken)(token);
            await auth_service_1.authService.activate(payload.sub, token);
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.success(200, messages_1.Messages.ACCOUNT_ACTIVATED));
        }
        catch (err) {
            if (err instanceof HttpError_1.HttpError) {
                return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(err.status, err.message, err.details));
            }
            if (err.name === "TokenExpiredError") {
                return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(400, messages_1.Messages.LINK_EXPIRED));
            }
            if (err.name === "JsonWebTokenError") {
                return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(400, messages_1.Messages.TOKEN_INVALID));
            }
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(500, messages_1.Messages.SERVER_ERROR));
        }
    },
    login: async (req, res) => {
        const { email, password } = req.body;
        try {
            await auth_service_1.authService.login(email, password);
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.success(200, messages_1.Messages.OTP_SENT));
        }
        catch (err) {
            if (err instanceof HttpError_1.HttpError) {
                return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(err.status, err.message, err.details));
            }
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(500, messages_1.Messages.SERVER_ERROR, err));
        }
    },
    // Salvataggio refresh token nei cookie
    createSession: async (req, res) => {
        const { email, otp } = req.body;
        try {
            const session = await auth_service_1.authService.createSession(email, otp);
            const { accessToken, refreshToken, account } = session;
            res.cookie("refresh_token", refreshToken, {
                httpOnly: true,
                secure: true,
                sameSite: "strict",
                maxAge: 1000 * 60 * 60 * 24 * 7,
            });
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.success(200, messages_1.Messages.SESSION_CREATED, {
                accessToken,
                account
            }));
        }
        catch (err) {
            if (err instanceof HttpError_1.HttpError) {
                return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(err.status, err.message, err.details));
            }
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(500, messages_1.Messages.SERVER_ERROR, err));
        }
    },
    refresh: async (req, res) => {
        const token = req.cookies.refresh_token;
        if (!token) {
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(401, messages_1.Messages.TOKEN_MISSING));
        }
        try {
            const newAccessToken = await auth_service_1.authService.refresh(token);
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.success(200, messages_1.Messages.TOKEN_CREATED, { accessToken: newAccessToken }));
        }
        catch (err) {
            if (err instanceof HttpError_1.HttpError) {
                return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(err.status, err.message, err.details));
            }
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(500, messages_1.Messages.SERVER_ERROR, err));
        }
    },
    // 1. Cancellazione token dai cookie
    logout: async (req, res) => {
        const { token } = req.body;
        if (!token) {
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(401, messages_1.Messages.TOKEN_MISSING));
        }
        try {
            await auth_service_1.authService.logout(token);
            res.clearCookie("refresh_token");
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.success(200, messages_1.Messages.LOGOUT_OK));
        }
        catch (error) {
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(500, messages_1.Messages.SERVER_ERROR, error));
        }
    },
};
