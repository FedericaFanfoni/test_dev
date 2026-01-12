import Stripe from "stripe";
import { prisma } from "../lib/prisma";
import { stripe } from "../lib/stripe";
import { Messages } from "../utils/messages";
import { HttpError } from "../errors/HttpError";
import { StripeHttpError, NotFoundError } from "../errors/errors";
import { accountService } from "../services/account.service";

export const stripeService = {
  createSubscription: async (accountId: string, plan: string, pmId: string) => {
    const account = await prisma.account.findUnique({
      where: { id: accountId },
      include: { customer: true },
    });

    if (!account?.customer?.customerId) {
      throw new HttpError(400, Messages.NO_CUSTOMER_ASSOCIATED);
    }

    // lookup_keys: basic_monthly - pro_monthly

    const prices = await stripe.prices.list({
      lookup_keys: [plan],
      active: true,
      limit: 1,
    });

    if (!prices.data.length) {
      throw new HttpError(400, Messages.PLAN_INVALID);
    }

    const priceId = prices.data[0].id;
    const { customerId } = account.customer;

    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      collection_method: "charge_automatically",
      default_payment_method: pmId,
      payment_settings: {
        save_default_payment_method: "on_subscription",
      },
    });

    return {
      subscriptionId: subscription.id,
      status: subscription.status,
    };
  },

  upgradeSubscription: async (accountId: string, plan: string) => {
    const account = await prisma.account.findUnique({
      where: { id: accountId },
      include: { customer: true },
    });

    if (!account?.customer?.customerId) {
      throw new HttpError(400, Messages.NO_CUSTOMER_ASSOCIATED);
    }

    const prices = await stripe.prices.list({
      lookup_keys: [plan],
      active: true,
      limit: 1,
    });

    if (!prices.data.length) {
      throw new HttpError(400, Messages.PLAN_INVALID);
    }

    const priceId = prices.data[0].id;
    const { customerId } = account.customer;
  },

  setupIntent: async (accountId: string): Promise<string> => {
    try {
      const account = await prisma.account.findUnique({
        where: { id: accountId },
        include: { customer: true },
      });

      if (!account) {
        throw new NotFoundError(Messages.ACCOUNT_NOT_FOUND);
      }

      if (!account?.customer?.customerId) {
        throw new HttpError(400, Messages.NO_CUSTOMER_ASSOCIATED);
      }

      const { customerId } = account.customer;

      const setupIntent = await stripe.setupIntents.create({
        customer: customerId,
        usage: "off_session",
      });

      if (!setupIntent.client_secret) {
        throw new HttpError(500, Messages.CLIENT_SECRET);
      }

      return setupIntent.client_secret;
    } catch (error: unknown) {
      handleStripeError(error);
    }
  },
};

export function handleStripeError(error: unknown): never {
  if (error instanceof Stripe.errors.StripeError) {
    switch (error.type) {
      case "StripeInvalidRequestError":
        throw new StripeHttpError(400, error.message, error);

      case "StripeRateLimitError":
        throw new StripeHttpError(
          429,
          "Too many requests to payment provider",
          error
        );

      case "StripeAuthenticationError":
      case "StripePermissionError":
        throw new StripeHttpError(
          500,
          "Payment provider authentication error",
          error
        );

      case "StripeAPIError":
        throw new StripeHttpError(
          502,
          "Payment provider temporarily unavailable",
          error
        );

      default:
        throw new StripeHttpError(500, "Payment provider error", error);
    }
  }

  throw error;
}
