import { prisma } from "../lib/prisma";
import type { Prisma, Plan } from "@prisma/client";

export class PlanRepository {
  findByLookupKey(lookupKey: string, tx: Prisma.TransactionClient = prisma) {
    return tx.plan.findUnique({
      where: { lookupKey },
    });
  }
}

export const planRepository = new PlanRepository();
