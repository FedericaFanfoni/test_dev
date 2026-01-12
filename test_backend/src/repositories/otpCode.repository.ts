import { prisma } from "../lib/prisma";
import type { Prisma, OtpCode } from "@prisma/client";

export class OtpCodeRepository {
  findValidByChallengeId(
    challengeId: string,
    tx: Prisma.TransactionClient = prisma
  ): Promise<OtpCode | null> {
    return tx.otpCode.findFirst({
      where: {
        challengeId: challengeId,
        used: false,
        expiresAt: { gt: new Date() },
      },
    });
  }

  markAsUsed(id: string, tx: Prisma.TransactionClient = prisma) {
    return tx.otpCode.update({
      where: { id },
      data: { used: true },
    });
  }
}

export const otpCodeRepository = new OtpCodeRepository();
