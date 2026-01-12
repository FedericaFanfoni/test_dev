"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.accountController = void 0;
const HttpError_1 = require("../errors/HttpError");
const account_service_1 = require("../services/account.service");
const httpResponse_1 = require("../utils/httpResponse");
const messages_1 = require("../utils/messages");
const sendResponse_1 = require("../utils/sendResponse");
exports.accountController = {
    getByEmail: async (req, res) => {
        const { email } = req.body;
        try {
            const account = await account_service_1.accountService.getByEmail(email);
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.success(201, "", account));
        }
        catch (err) {
            if (err instanceof HttpError_1.HttpError) {
                return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(err.status, err.message, err.details));
            }
            return (0, sendResponse_1.sendResponse)(res, httpResponse_1.ResponseBuilder.error(500, messages_1.Messages.SERVER_ERROR, err));
        }
    },
};
