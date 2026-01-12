import { Request, Response } from "express";
import { HttpError } from "../errors/HttpError";
import {
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
} from "../errors/errors";
import { twoFAService } from "../services/2fa.service";
import { ResponseBuilder } from "../utils/httpResponse";
import { Messages } from "../utils/messages";
import { sendResponse } from "../utils/sendResponse";

export class TwoFAController {
  async generate2FA(req: Request, res: Response) {
    try {
      const { qrCode } = await twoFAService.generate2FA(req.account!.id);

      return sendResponse(
        res,
        ResponseBuilder.success(200, Messages.TWO_FA_CREATED, { qrCode })
      );
    } catch (err) {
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

  async verify2FACode(req: Request, res: Response) {
    const { code } = req.body;

    try {
      const isVerified = await twoFAService.verify2FACode(
        req.account!.id,
        code
      );

      return sendResponse(
        res,
        ResponseBuilder.success(200, Messages.TWO_FA_ACTIVATED, isVerified)
      );
    } catch (err) {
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
}

export const twoFAController = new TwoFAController();
