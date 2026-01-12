"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashToken = exports.verifyToken = exports.generateTemporaryToken = exports.generateRefreshToken = exports.generateAccessToken = void 0;
const crypto_1 = __importDefault(require("crypto"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const generateAccessToken = (accountId) => {
    return jsonwebtoken_1.default.sign({ sub: accountId }, process.env.JWT_SECRET, { expiresIn: "15m" });
};
exports.generateAccessToken = generateAccessToken;
const generateRefreshToken = (accountId) => {
    return jsonwebtoken_1.default.sign({ sub: accountId }, process.env.JWT_SECRET, {
        expiresIn: "7d"
    });
};
exports.generateRefreshToken = generateRefreshToken;
const generateTemporaryToken = (accountId) => {
    return jsonwebtoken_1.default.sign({ sub: accountId }, process.env.JWT_SECRET, { expiresIn: "24h" });
};
exports.generateTemporaryToken = generateTemporaryToken;
const verifyToken = (token) => {
    return jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
};
exports.verifyToken = verifyToken;
const hashToken = async (token) => {
    return crypto_1.default.createHash("sha256").update(token).digest("hex");
};
exports.hashToken = hashToken;
