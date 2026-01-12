import { prisma } from "../lib/prisma";
import type { Prisma } from "@prisma/client";

export class TwoFARepository {
  saveSecret(
    accountId: string,
    base32Secret: string,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.account.update({
      where: { id: accountId },
      data: {
        secret2FA: base32Secret,
        enabled2FA: false,
      },
    });
  }

  activate2FA(accountId: string, tx: Prisma.TransactionClient = prisma) {
    return tx.account.update({
      where: { id: accountId },
      data: { enabled2FA: true },
    });
  }

  deactivate2FA(accountId: string, tx: Prisma.TransactionClient = prisma) {
    return tx.account.update({
      where: { id: accountId },
      data: {
        enabled2FA: false,
        secret2FA: null,
      },
    });
  }
  
}

export const twoFARepository = new TwoFARepository();
