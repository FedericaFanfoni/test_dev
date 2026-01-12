import type { Prisma, Customer } from "@prisma/client";
import { prisma } from "../lib/prisma";

export class CustomerRepository {
  create(
    data: Prisma.CustomerCreateInput,
    tx: Prisma.TransactionClient = prisma
  ): Promise<Customer> {
    return tx.customer.create({ data });
  }

  findByAccountId(
    accountId: string,
    tx: Prisma.TransactionClient = prisma
  ): Promise<Customer | null> {
    return tx.customer.findUnique({
      where: { accountId },
    });
  }
};

export const customerRepository = new CustomerRepository();
