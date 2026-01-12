import { Request, Response } from "express";
import { stripeService } from "../services/stripe.service";
import { HttpError } from "../errors/HttpError";
import { ResponseBuilder } from "../utils/httpResponse";
import { sendResponse } from "../utils/sendResponse";
import { Messages } from "../utils/messages";
import {
  CreateSubscriptionDto,
  UpgradeSubscriptionDTO,
  SetupIntetDto,
} from "../models/stripe.schema";

export class StripeController {
  async createSubscription (
    req: Request<{}, {}, CreateSubscriptionDto>,
    res: Response
  ){
    try {
      const accountId = req.account!.id;
      const { plan, pmId } = req.body;

      await stripeService.createSubscription(accountId, plan, pmId);

      return sendResponse(
        res,
        ResponseBuilder.success(201, Messages.CLIENT_SECRET)
      );
    } catch (err: unknown) {
      if (err instanceof HttpError) {
        return sendResponse(
          res,
          ResponseBuilder.error(err.status, err.message, err.details)
        );
      }

      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR, err)
      );
    }
  }

  async updateSubscription (
    req: Request<{}, {}, UpgradeSubscriptionDTO>,
    res: Response
  ) {
    const { plan } = req.body;
  }

  async setupIntent (req: Request<{}, {}, SetupIntetDto>, res: Response) {
    try {

      const accountId = req.account!.id;
      const clientSecret = await stripeService.setupIntent(accountId);

      return sendResponse(
        res,
        ResponseBuilder.success(201, Messages.CLIENT_SECRET, clientSecret)
      );

    } catch (err: unknown) {

      if (err instanceof HttpError) {
        return sendResponse(
          res,
          ResponseBuilder.error(err.status, err.message, err.details)
        );
      }

      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR, err)
      );
    }
  }
};

export const stripeController = new StripeController();