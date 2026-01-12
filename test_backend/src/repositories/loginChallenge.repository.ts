import { prisma } from "../lib/prisma";
import { Prisma } from "@prisma/client";
import { addMinutes } from "date-fns";

export class LoginChallengeRepository {
  create(
    accountId: string,
    hashedOtp: string,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.loginChallenge.create({
      data: {
        accountId,
        expiresAt: addMinutes(new Date(), 5),
        otpCodes: {
          create: {
            code: hashedOtp,
            expiresAt: addMinutes(new Date(), 5),
          },
        },
      },
    });
  }

  findByIdWithOtpAndAccount(
    id: string,
    hashed: string,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.loginChallenge.findUnique({
      where: { id },
      include: {
        otpCodes: {
          where: {
            code: hashed,
            used: false,
          },
        },
        account: true,
      },
    });
  }
  
  findByIdWithAccount(
    challengeId: string,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.loginChallenge.findUnique({
      where: { id: challengeId },
      include: {
        account: true,
      },
    });
  }

  invalidateActiveByAccount(
    accountId: string,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.loginChallenge.updateMany({
      where: {
        accountId,
        expiresAt: { gt: new Date() },
      },
      data: { expiresAt: new Date() },
    });
  }

  markAsVerified(challengeId: string, tx: Prisma.TransactionClient = prisma) {
    return tx.loginChallenge.update({
      where: { id: challengeId },
      data: { verified: true },
    });
  }

  delete(id: string, tx: Prisma.TransactionClient = prisma) {
    return tx.loginChallenge.delete({
      where: { id },
    });
  }
}

export const loginChallengeRepository = new LoginChallengeRepository();
