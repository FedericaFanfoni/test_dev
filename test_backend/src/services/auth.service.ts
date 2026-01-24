import bcrypt from "bcryptjs";
import { addDays, startOfDay } from "date-fns";
import { stripe } from "../lib/stripe";
import { prisma } from "../lib/prisma";
import { accountRepository } from "../repositories/account.repository";
import { customerRepository } from "../repositories/customer.repository";
import { temporaryTokenRepository } from "../repositories/tmpToken.respository";
import { sessionRepository } from "../repositories/session.repository";
import { planRepository } from "../repositories/plan.repository";
import { subscriptionRepository } from "../repositories/subscription.repository";
import { loginChallengeRepository } from "../repositories/loginChallenge.repository";
import { otpCodeRepository } from "../repositories/otpCode.repository";
import { SubscriptionStatus } from "@prisma/client";
import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
  StripeHttpError,
} from "../errors/errors";
import {
  generateAccessToken,
  generateRefreshToken,
  generateTemporaryToken,
  hashToken,
} from "../utils/jwt";
import { Messages } from "../utils/messages";
import { generateOTP, compareOtp } from "../utils/otp";
import { getMailer } from "./email.service";
import {
  createSessionExpiration,
  normalizeUA,
  sameSubnet,
} from "../utils/session";

export class AuthService {
  // 1. Controllo esistenza account
  // 2. Creazione account
  // 3. Creazione token temporaneo per email attivazione
  async register(email: string, password: string, name: string) {
    const mailer = getMailer();
    const existing = await accountRepository.findByEmail(email);

    if (existing) {
      throw new ConflictError(Messages.EMAIL_ALREADY_REGISTERED);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { account, activationToken } = await prisma.$transaction(
      async (tx) => {
        const account = await accountRepository.create(
          {
            email,
            password: hashedPassword,
            name,
          },
          tx
        );

        const activationToken = generateTemporaryToken(account.id);

        await temporaryTokenRepository.create(
          {
            token: activationToken,
            account: {
              connect: { id: account.id },
            },
            expiresAt: addDays(new Date(), 1),
          },
          tx
        );

        return { account, activationToken };
      }
    );

    try {
      await mailer.sendMail({
        from: "Support <noreply@tuodominio.com>",
        to: email,
        subject: "Attivazione account",
        html: `
                <h1>Ciao, ${name}!</h1>
                <p>Clicca sul link qui sotto per attivare il tuo account:</p>
                <a href="${process.env.APP_URL}/activate?token=${activationToken}">Attiva Account</a>`,
      });
    } catch (emailError) {
      throw new NotFoundError(Messages.EMAIL_FAILED_SEND);
    }

    return account;
  }

  // 1. Controllo esistenza account
  // 2. Assegnazione del piano free all'account
  // 3. Attivazione account
  // 4. Creazione customer
  // 5. Aggiornamento temporary token
  async activate(accountId: string, token: string) {
    const account = await accountRepository.findById(accountId);

    if (!account) {
      throw new NotFoundError(Messages.ACCOUNT_NOT_FOUND);
    }

    if (account.active) {
      throw new ConflictError(Messages.ALREADY_ACTIVE);
    }

    const freePlan = await planRepository.findByLookupKey("free");

    if (!freePlan) {
      throw new NotFoundError(Messages.PLAN_NOT_FOUND);
    }

    const tempToken = await temporaryTokenRepository.findValid(
      token,
      accountId
    );

    if (!tempToken) {
      throw new NotFoundError(Messages.TOKEN_INVALID_OR_EXPIRED);
    }

    await prisma.$transaction(async (tx) => {
      await accountRepository.activateAccount(accountId, tx);
      await temporaryTokenRepository.markAsUsed(token, accountId, tx);

      await subscriptionRepository.createFreeSubscription(
        {
          account: { connect: { id: accountId } },
          plan: { connect: { id: freePlan.id } },
          status: SubscriptionStatus.active,
          currentPeriodStart: startOfDay(new Date()),
          currentPeriodEnd: null,
          priceId: null,
          subscriptionId: null,
        },
        tx
      );
    });

    const existingCustomer = await customerRepository.findByAccountId(
      account.id
    );

    if (existingCustomer) {
      return existingCustomer.customerId;
    }

    let customer;

    try {
      customer = await stripe.customers.create({
        email: account.email,
        name: account.name,
        metadata: {
          accountId: account.id,
        },
      });
    } catch (err) {
      throw new StripeHttpError(500, Messages.CUSTOMER_CREATION_FAILED);
    }

    await customerRepository.create({
      customerId: customer.id,
      account: {
        connect: { id: account.id },
      },
    });
  }

  // 1. Ricerca account tramite email
  // 2. Verifica password account
  // 3. Creazione codice OTP
  // 4. Invio codice OTP
  async login(email: string, password: string) {
    const account = await accountRepository.findByEmail(email);

    if (!account) {
      throw new NotFoundError(Messages.ACCOUNT_NOT_FOUND);
    }

    const valid = await bcrypt.compare(password, account.password);

    if (!valid) {
      throw new UnauthorizedError(Messages.PASSWORD_INVALID);
    }

    const otp = generateOTP();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const mailer = getMailer();

    const challenge = await prisma.$transaction(async (tx) => {
      await loginChallengeRepository.invalidateActiveByAccount(account.id, tx);
      return loginChallengeRepository.create(account.id, hashedOtp, tx);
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

      return {
        requires2FA: true,
        challengeId: challenge.id,
      };
    } catch (emailError) {
      await loginChallengeRepository.delete(challenge.id);

      throw new NotFoundError(Messages.OTP_SEND_FAILED);
    }
  }

  // 1. Ricerca OTP nel db
  // 2. Controllo scadenza OTP
  // 3. Ricerca account in db
  // 4. Generazione access e refresh token
  async createSession(
    challengeId: string,
    otp: string,
    userAgent?: string,
    ipAddress?: string
  ) {
    const mailer = getMailer();
    const now = new Date();

    const challenge = await loginChallengeRepository.findByIdWithAccount(
      challengeId
    );

    if (!challenge) {
      throw new UnauthorizedError(Messages.CHALLENGE_INVALID);
    }

    if (challenge.expiresAt < now || challenge.verified) {
      throw new UnauthorizedError(Messages.CHALLENGE_EXPIRED);
    }

    const otpRecord = await otpCodeRepository.findValidByChallengeId(
      challengeId
    );
    
    if (!otpRecord) {
      throw new UnauthorizedError(Messages.OTP_INVALID);
    }

    const isValid = await compareOtp(otp, otpRecord.code);

    if (!isValid) {
      throw new UnauthorizedError(Messages.OTP_INVALID);
    }

    if (otpRecord.used) {
      throw new UnauthorizedError(Messages.OTP_ALREADY_USED);
    }

    if (otpRecord.expiresAt < now) {
      throw new UnauthorizedError(Messages.OTP_EXPIRED);
    }

    const account = challenge.account;

    const accessToken = generateAccessToken(account.id);
    const refreshToken = generateRefreshToken(account.id);
    const hashedRefresh = hashToken(refreshToken);
    const expiresAt = createSessionExpiration();

    await prisma.$transaction(async (tx) => {
      await sessionRepository.create(
        {
          accountId: account.id,
          refreshToken: hashedRefresh,
          expiresAt,
          userAgent,
          ipAddress,
        },
        tx
      );
      await otpCodeRepository.markAsUsed(otpRecord.id, tx);
      await loginChallengeRepository.markAsVerified(challengeId, tx);
    });

    try {
      await mailer.sendMail({
        from: "Support <noreply@tuodominio.com>",
        to: account.email,
        subject: "Accesso completato",
        html: `<p>Accesso al tuo account completato.</p>`,
      });
    } catch (err) {
      console.error(err);
      throw new NotFoundError(Messages.EMAIL_FAILED_SEND);
    }

    return {
      accessToken,
      refreshToken,
      account: {
        id: account.id,
        email: account.email,
        name: account.name,
        imageUrl: account.imageUrl,
        createdAt: account.createdAt,
        active: account.active,
        enabled2FA: account.enabled2FA,
      },
    };
  }

  async getSession(token: string, userAgent?: string, ipAddress?: string) {
    const hash = hashToken(token);
    const session = await sessionRepository.findByToken(hash);
    const now = new Date();

    if (!session || session.revoked || session.expiresAt < now) {
      throw new UnauthorizedError(Messages.TOKEN_INVALID_OR_EXPIRED, {
        authenticated: false,
      });
    }

    const currentUA = normalizeUA(userAgent);
    const storedUA = normalizeUA(session.userAgent);
    const currentIP = ipAddress;

    const uaMismatch = storedUA && currentUA && storedUA !== currentUA;

    const ipMismatch =
      session.ipAddress && !sameSubnet(session.ipAddress, currentIP);

    if (uaMismatch || ipMismatch) {
      await sessionRepository.revokeByToken(hash);
      throw new UnauthorizedError(Messages.TOKEN_INVALID_OR_EXPIRED, {
        authenticated: false,
      });
    }

    return { authenticated: true };
  }

  // 1. Controllo validità refresh token
  // 2. Generazione nuovo access token
  async refresh(token: string) {
    const hashed = hashToken(token);

    const session = await sessionRepository.findByToken(hashed);

    if (!session) {
      throw new UnauthorizedError(Messages.TOKEN_NOT_FOUND);
    }

    if (session.revoked) {
      throw new UnauthorizedError(Messages.TOKEN_INVALID);
    }

    if (session.expiresAt < new Date()) {
      throw new UnauthorizedError(Messages.TOKEN_EXPIRED);
    }

    const accessToken = generateAccessToken(session.accountId);
    return accessToken;
  }

  // 1. Revoke refresh token
  async logout(token: string) {
    const hashed = hashToken(token);
    await sessionRepository.revokeByToken(hashed);
  }
}

export const authService = new AuthService();
