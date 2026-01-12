import { prisma } from "../lib/prisma";
import type { Prisma, TemporaryToken } from "@prisma/client";

export class TemporaryTokenRepository {
  create(
    data: Prisma.TemporaryTokenCreateInput,
    tx: Prisma.TransactionClient = prisma
  ): Promise<TemporaryToken> {
    return tx.temporaryToken.create({ data });
  }
  findValid(
    token: string,
    accountId: string,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.temporaryToken.findFirst({
      where: {
        token,
        accountId,
        used: false,
        expiresAt: {
          gt: new Date(),
        },
      },
    });
  }
  markAsUsed(
    token: string,
    accountId: string,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.temporaryToken.updateMany({
      where: { token, accountId, used: false },
      data: { used: true },
    });
  }
}

export const temporaryTokenRepository = new TemporaryTokenRepository();
