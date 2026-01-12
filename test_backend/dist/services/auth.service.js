"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const errors_1 = require("../errors/errors");
const prisma_1 = require("../lib/prisma");
const jwt_1 = require("../utils/jwt");
const messages_1 = require("../utils/messages");
const otp_1 = require("../utils/otp");
const email_service_1 = require("./email.service");
exports.authService = {
    // 1. Controllo esistenza account
    // 2. Creazione account
    // 3. Creazione customer legato a account
    // 4. Creazione token temporaneo per email attivazione 
    register: async (email, password, name) => {
        const mailer = (0, email_service_1.getMailer)();
        const existing = await prisma_1.prisma.account.findUnique({ where: { email } });
        if (existing) {
            throw new errors_1.ConflictError(messages_1.Messages.EMAIL_ALREADY_REGISTERED);
        }
        let account;
        let customer;
        let activationToken;
        await prisma_1.prisma.$transaction(async (tx) => {
            const hashedPassword = await bcryptjs_1.default.hash(password, 10);
            account = await tx.account.create({
                data: {
                    email,
                    password: hashedPassword,
                    name
                },
            });
            customer = await tx.customer.create({
                data: {
                    email,
                    name,
                    accountId: account.id
                }
            });
            activationToken = (0, jwt_1.generateTemporaryToken)(account.id);
            await tx.temporaryToken.create({
                data: {
                    token: activationToken,
                    accountId: account.id,
                    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
                }
            });
        });
        try {
            await mailer.sendMail({
                from: "Support <noreply@tuodominio.com>",
                to: email,
                subject: "Attivazione account",
                html: `
                <h1>Ciao, ${name}!</h1>
                <p>Clicca sul link qui sotto per attivare il tuo account:</p>
                <a href="${process.env.APP_URL}/api/auth/activate?token=${activationToken}">Attiva Account</a>`,
            });
        }
        catch (emailError) {
            throw new errors_1.NotFoundError(messages_1.Messages.EMAIL_FAILED_SEND);
        }
        return account;
    },
    // 1. Controllo esistenza account
    // 2. Attivazione account
    // 2. Aggiornamento temporary token
    activate: async (accountId, token) => {
        const account = await prisma_1.prisma.account.findUnique({ where: { id: accountId } });
        if (!account) {
            throw new errors_1.NotFoundError(messages_1.Messages.ACCOUNT_NOT_FOUND);
        }
        ;
        return await prisma_1.prisma.$transaction(async (tx) => {
            await tx.account.update({
                where: { id: accountId },
                data: { active: true },
            });
            await tx.temporaryToken.updateMany({
                where: { token, accountId },
                data: { used: true }
            });
        });
    },
    // 1. Ricerca account tramite email
    // 2. Verifica password account
    // 3. Creazione codice OTP
    // 4. Invio codice OTP
    login: async (email, password) => {
        const account = await prisma_1.prisma.account.findUnique({ where: { email } });
        if (!account) {
            throw new errors_1.NotFoundError(messages_1.Messages.ACCOUNT_NOT_FOUND);
        }
        ;
        const valid = await bcryptjs_1.default.compare(password, account.password);
        if (!valid) {
            throw new errors_1.UnauthorizedError(messages_1.Messages.PASSWORD_INVALID);
        }
        const otp = (0, otp_1.generateOTP)();
        const mailer = (0, email_service_1.getMailer)();
        const otpRecord = await prisma_1.prisma.otpCode.create({
            data: {
                email,
                code: otp,
            },
        });
        try {
            await mailer.sendMail({
                from: "Support <noreply@tuodominio.com>",
                to: email,
                subject: "Il tuo codice OTP",
                html: `
            <h1>Codice OTP</h1>
            <p>Ecco il tuo codice:</p>
            <h2>${otp}</h2>
            <p>Valido per 5 minuti.</p>
          `,
            });
            return otp;
        }
        catch (emailError) {
            await prisma_1.prisma.otpCode.delete({
                where: { id: otpRecord.id }
            });
            throw new errors_1.ConflictError(messages_1.Messages.OTP_SEND_FAILED);
        }
    },
    // 1. Ricerca OTP nel db
    // 2. Controllo scadenza OTP
    // 3. Ricerca account in db
    // 4. Generazione access e refresh token
    createSession: async (email, otp) => {
        const mailer = (0, email_service_1.getMailer)();
        const otpRecord = await prisma_1.prisma.otpCode.findFirst({
            where: {
                code: otp,
                email
            }
        });
        if (!otpRecord) {
            throw new errors_1.UnauthorizedError(messages_1.Messages.OTP_INVALID);
        }
        // 15 minuti di validità
        const expiryMinutes = 15;
        const now = new Date();
        const expiresAt = new Date(otpRecord.createdAt.getTime() + expiryMinutes * 60000);
        if (now > expiresAt) {
            await prisma_1.prisma.otpCode.delete({
                where: { id: otpRecord.id }
            });
            throw new errors_1.UnauthorizedError(messages_1.Messages.OTP_EXPIRED);
        }
        const account = await prisma_1.prisma.account.findUnique({
            where: { email },
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
                active: true
            }
        });
        if (!account) {
            throw new errors_1.NotFoundError(messages_1.Messages.ACCOUNT_NOT_FOUND);
        }
        ;
        const accessToken = (0, jwt_1.generateAccessToken)(account.id);
        const refreshToken = (0, jwt_1.generateRefreshToken)(account.id);
        const hashedRefresh = await (0, jwt_1.hashToken)(refreshToken);
        const expiresInDays = 7;
        const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);
        await prisma_1.prisma.$transaction(async (tx) => {
            await tx.refreshToken.create({
                data: {
                    token: hashedRefresh,
                    accountId: account.id,
                    expiresAt,
                },
            });
            await tx.otpCode.delete({
                where: { id: otpRecord.id }
            });
        });
        try {
            await mailer.sendMail({
                from: "Support <noreply@tuodominio.com>",
                to: email,
                subject: "Accesso completato",
                html: `<p>Accesso al tuo account completato.</p>`,
            });
        }
        catch (emailError) {
            throw new errors_1.NotFoundError(messages_1.Messages.EMAIL_FAILED_SEND);
        }
        return { accessToken, refreshToken, account };
    },
    // 1. Controllo validità refresh token
    // 2. Generazione nuovo access token
    refresh: async (token) => {
        const hashedToken = await prisma_1.prisma.refreshToken.findUnique({ where: { token }, });
        if (!hashedToken) {
            throw new errors_1.UnauthorizedError(messages_1.Messages.TOKEN_NOT_FOUND);
        }
        if (hashedToken.revoked) {
            throw new errors_1.UnauthorizedError(messages_1.Messages.TOKEN_INVALID);
        }
        if (hashedToken.expiresAt < new Date()) {
            throw new errors_1.UnauthorizedError(messages_1.Messages.TOKEN_EXPIRED);
        }
        let match;
        if (hashedToken) {
            match = await bcryptjs_1.default.compare(token, hashedToken.token);
        }
        if (!match) {
            throw new errors_1.UnauthorizedError(messages_1.Messages.TOKEN_INVALID);
        }
        const accessToken = (0, jwt_1.generateAccessToken)(hashedToken.accountId);
        return accessToken;
    },
    // 1. Revoke refresh token
    logout: async (token) => {
        return prisma_1.prisma.refreshToken.update({
            where: { token },
            data: { revoked: true },
        });
    },
};
