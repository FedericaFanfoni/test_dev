"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Messages = void 0;
var Messages;
(function (Messages) {
    // AUTH
    Messages["REGISTER_OK"] = "Registration ok";
    Messages["LOGIN_OK"] = "Login ok";
    Messages["SESSION_CREATED"] = "Session created";
    Messages["LOGOUT_OK"] = "Logout ok";
    Messages["PASSWORD_INVALID"] = "Invalid password";
    // OTP
    Messages["OTP_SENT"] = "OTP sent";
    Messages["OTP_INVALID"] = "Invalid OTP";
    Messages["OTP_EXPIRED"] = "OTP expired";
    Messages["OTP_SEND_FAILED"] = "Failed to send OTP";
    // TOKENS (ACCESS / REFRESH / ACTIVATION)
    Messages["TOKEN_CREATED"] = "Token created";
    Messages["TOKEN_MISSING"] = "Token is missing";
    Messages["TOKEN_INVALID"] = "Invalid token";
    Messages["TOKEN_EXPIRED"] = "Token expired";
    Messages["TOKEN_REVOKED"] = "Token revoked";
    Messages["TOKEN_NOT_FOUND"] = "Token not found";
    Messages["TOKEN_MISMATCH"] = "Token mismatch";
    Messages["REFRESH_TOKEN_REQUIRED"] = "Refresh token is required";
    Messages["ACCESS_TOKEN_REQUIRED"] = "Access token is required";
    // ACTIVATION
    Messages["ACCOUNT_ACTIVATED"] = "Account activated";
    Messages["ACTIVATION_FAILED"] = "Activation failed";
    Messages["LINK_EXPIRED"] = "Link expired";
    // ACCOUNT
    Messages["ACCOUNT_NOT_FOUND"] = "Account not found";
    Messages["PROFILE_IMAGE_UPLOADED"] = "Profile image uploaded";
    Messages["FILE_MISSING"] = "No file provided";
    Messages["FILE_INVALID"] = "Invalid file type";
    // ZOS
    Messages["VALIDATION_ERROR"] = "Validation error";
    // GENERIC
    Messages["SERVER_ERROR"] = "Server error";
    // EMAIL 
    Messages["EMAIL_ALREADY_REGISTERED"] = "Email already registered";
    Messages["EMAIL_FAILED_SEND"] = "Failed to send email";
    Messages["EMAIL_INVALID"] = "Invalid email";
})(Messages || (exports.Messages = Messages = {}));
;
