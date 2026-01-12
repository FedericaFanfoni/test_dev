import { prisma } from "../lib/prisma";
import type { Prisma, Subscription } from "@prisma/client";

export class SubscriptionRepository {
  createFreeSubscription(
    data: Prisma.SubscriptionCreateInput,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.subscription.create({ data });
  }
}

export const subscriptionRepository = new SubscriptionRepository();
