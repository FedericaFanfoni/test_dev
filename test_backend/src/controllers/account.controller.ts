import { Request, Response } from "express";
import { HttpError } from "../errors/HttpError";
import { UploadProfileImageDto } from "../models/account.schema";
import { accountService } from "../services/account.service";
import { ResponseBuilder } from "../utils/httpResponse";
import { Messages } from "../utils/messages";
import { sendResponse } from "../utils/sendResponse";

export class AccountController {
  async me(req: Request, res: Response) {
    try {
      const accountId = req.account!.id; // preso da authGuard
      const account = await accountService.me(accountId);

      return sendResponse(res, ResponseBuilder.success(200, "", { account }));

    } catch (err: any) {
      if (err instanceof HttpError) {
        return sendResponse(
          res,
          ResponseBuilder.error(err.status, err.message, err.details)
        );
      }
      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR)
      );
    }
  }

  async uploadProfileImage(
    req: Request<{}, {}, UploadProfileImageDto>,
    res: Response
  ) {
    try {
      if (!req.file) {
        return sendResponse(
          res,
          ResponseBuilder.error(400, Messages.FILE_MISSING)
        );
      }

      const accountId = req.account!.id; // preso da authGuard
      const imageUrl = await accountService.uploadProfileImage(
        accountId,
        req.file
      );

      return sendResponse(
        res,
        ResponseBuilder.success(200, Messages.PROFILE_IMAGE_UPLOADED, {
          imageUrl,
        })
      );
    } catch (err: any) {
      if (err instanceof HttpError) {
        return sendResponse(
          res,
          ResponseBuilder.error(err.status, err.message, err.details)
        );
      }
      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR)
      );
    }
  }
  
};

export const accountController = new AccountController();
