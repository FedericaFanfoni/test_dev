import { z } from "zod";
import { Messages } from "../utils/messages";

export const createSubscriptionSchema = z.object({
  plan: z.string(),
  pmId: z.string(),
});

export type CreateSubscriptionDto = z.infer<typeof createSubscriptionSchema>;

export const upgradeSubscriptionSchema = z.object({
    plan: z.string()
});

export type UpgradeSubscriptionDTO = z.infer<typeof upgradeSubscriptionSchema>;

export const setupIntentSchema = z.object({});

export type SetupIntetDto = z.infer<typeof setupIntentSchema>;
