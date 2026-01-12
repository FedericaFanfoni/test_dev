import QRCode from "qrcode";
import speakeasy from "speakeasy";
import {
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
} from "../errors/errors";
import { twoFARepository } from "../repositories/2fa.repository";
import { accountRepository } from "../repositories/account.repository";
import { Messages } from "../utils/messages";

export class TwoFAService {
  async generate2FA(accountId: string) {
    const account = await accountRepository.findById(accountId);

    if (!account) {
      throw new NotFoundError(Messages.ACCOUNT_NOT_FOUND);
    }

    if (account.enabled2FA) {
      throw new BadRequestError(Messages.TWO_FA_ALREADY_ENABLED);
    }

    const secret = speakeasy.generateSecret({
      name: "TestApp (2FA)", // nome che appare su Google Authenticator
    });

    // Genera QR Code Base64
    const qrCodeDataUrl = await QRCode.toDataURL(secret.otpauth_url!);

    // Salva il secret nel db
    await twoFARepository.saveSecret(accountId, secret.base32);

    return {
      qrCode: qrCodeDataUrl,
    };
  }

  async verify2FACode(accountId: string, code: string) {
    const account = await accountRepository.findById(accountId);

    if (!account) {
      throw new NotFoundError(Messages.ACCOUNT_NOT_FOUND);
    }

    if (!account.secret2FA) {
      throw new BadRequestError(Messages.TWO_FA_NOT_INITIALIZED);
    }

    if (account.enabled2FA) {
      throw new BadRequestError(Messages.TWO_FA_ALREADY_ENABLED);
    }

    const verified = speakeasy.totp.verify({
      secret: account.secret2FA,
      encoding: "base32",
      token: code,
      window: 1,
    });

    if (!verified) {
      throw new UnauthorizedError(Messages.TWO_FA_INVALID_CODE);
    }

    // Attiva definitivamente la 2FA
    await twoFARepository.activate2FA(accountId);

    return { activate2FA: true };
  }

}

export const twoFAService = new TwoFAService();
