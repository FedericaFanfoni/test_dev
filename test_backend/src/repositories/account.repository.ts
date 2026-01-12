import { prisma } from "../lib/prisma";
import type { Account, Prisma } from "@prisma/client";

type SafeAccount = {
  id: string;
  email: string;
  name: string;
  imageUrl: string | null;
  createdAt: Date;
  active: boolean;
  enabled2FA: boolean;
};

type AccountImageUpdated = {
  id: string;
  imageUrl: string | null;
};

type AccountWithCustomerId = {
  id: string;
  customer: {
    customerId: string;
  } | null;
};

export class AccountRepository {
  create(
    data: Prisma.AccountCreateInput,
    tx: Prisma.TransactionClient = prisma
  ): Promise<Account> {
    return tx.account.create({ data });
  }

  activateAccount(accountId: string, tx: Prisma.TransactionClient = prisma) {
    return tx.account.update({
      where: { id: accountId },
      data: { active: true },
    });
  }

  findById(
    id: string,
    tx: Prisma.TransactionClient = prisma
  ): Promise<Account | null> {
    return tx.account.findUnique({
      where: { id },
    });
  }

  findByEmail(
    email: string,
    tx: Prisma.TransactionClient = prisma
  ): Promise<Account | null> {
    return tx.account.findUnique({
      where: { email },
    });
  }

  findPublicProfileById(id: string, tx: Prisma.TransactionClient = prisma) {
    return tx.account.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        imageUrl: true,
        enabled2FA: true,
      },
    });
  }

  uploadProfileImage(
    id: string,
    imageUrl: string,
    tx: Prisma.TransactionClient = prisma
  ): Promise<AccountImageUpdated> {
    return tx.account.update({
      where: { id },
      data: { imageUrl },
      select: {
        id: true,
        imageUrl: true,
      },
    });
  }

  getSafeAccountById(
    id: string,
    tx: Prisma.TransactionClient = prisma
  ): Promise<SafeAccount | null> {
    return tx.account.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        imageUrl: true,
        createdAt: true,
        active: true,
        enabled2FA: true,
      },
    });
  }
}

export const accountRepository = new AccountRepository();
