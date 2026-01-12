import { prisma } from "../lib/prisma";
import { Prisma } from "@prisma/client";

export class SessionRepository {
  create(
    data: Prisma.SessionUncheckedCreateInput,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.session.create({ data });
  }

  findByToken(hashedToken: string, tx: Prisma.TransactionClient = prisma) {
    return tx.session.findUnique({
      where: { refreshToken: hashedToken },
    });
  }

  revokeByToken(hashedToken: string, tx: Prisma.TransactionClient = prisma) {
    return tx.session.updateMany({
      where: { refreshToken: hashedToken },
      data: { revoked: true },
    });
  }

  revokeAllByAccount(accountId: string, tx: Prisma.TransactionClient = prisma) {
    return tx.session.updateMany({
      where: { accountId },
      data: { revoked: true },
    });
  }

  listByAccount(accountId: string, tx: Prisma.TransactionClient = prisma) {
    return tx.session.findMany({
      where: { accountId, revoked: false },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        createdAt: true,
        expiresAt: true,
        userAgent: true,
        ipAddress: true,
        deviceName: true,
      },
    });
  }
}

export const sessionRepository = new SessionRepository();
