import { Request, Response } from "express";
import { HttpError } from "../errors/HttpError";
import {
  ActivateDto,
  LoginDto,
  LogoutDto,
  OtpDto,
  RegisterDto,
} from "../models/auth.schema";
import { twoFAService } from "../services/2fa.service";
import { authService } from "../services/auth.service";
import { ResponseBuilder } from "../utils/httpResponse";
import { verifyToken } from "../utils/jwt";
import { Messages } from "../utils/messages";
import { sendResponse } from "../utils/sendResponse";

export class AuthController {
  async register(req: Request<{}, {}, RegisterDto>, res: Response) {
    try {
      const { email, password, name } = req.body;

      await authService.register(email, password, name);

      return sendResponse(
        res,
        ResponseBuilder.success(201, Messages.REGISTER_OK),
      );
    } catch (err: unknown) {
      if (err instanceof HttpError) {
        return sendResponse(
          res,
          ResponseBuilder.error(err.status, err.message, err.details),
        );
      }

      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR, err),
      );
    }
  }

  async activate(req: Request<{}, {}, {}, { token?: string }>, res: Response) {
    const { token } = req.query;

    console.log(token);

    if (!token) {
      return sendResponse(
        res,
        ResponseBuilder.error(400, Messages.TOKEN_NOT_FOUND),
      );
    }

    try {
      const payload = verifyToken(token) as { sub: string };
      await authService.activate(payload.sub, token);

      return sendResponse(
        res,
        ResponseBuilder.success(200, Messages.ACCOUNT_ACTIVATED),
      );
    } catch (err: any) {
      if (err instanceof HttpError) {
        return sendResponse(
          res,
          ResponseBuilder.error(err.status, err.message, err.details),
        );
      }

      if (err.name === "TokenExpiredError") {
        return sendResponse(
          res,
          ResponseBuilder.error(400, Messages.LINK_EXPIRED),
        );
      }

      if (err.name === "JsonWebTokenError") {
        return sendResponse(
          res,
          ResponseBuilder.error(400, Messages.TOKEN_INVALID),
        );
      }

      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR),
      );
    }
  }

  async login(req: Request<{}, {}, LoginDto>, res: Response) {
    const { email, password } = req.body;

    try {
      const { requires2FA, challengeId } = await authService.login(
        email,
        password,
      );

      return sendResponse(
        res,
        ResponseBuilder.success(200, Messages.OTP_SENT, {
          requires2FA,
          challengeId,
        }),
      );
    } catch (err: any) {
      if (err instanceof HttpError) {
        return sendResponse(
          res,
          ResponseBuilder.error(err.status, err.message, err.details),
        );
      }

      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR, err),
      );
    }
  }

  async createSession(req: Request<{}, {}, OtpDto>, res: Response) {
    const { challengeId, otp } = req.body;
    const userAgent = req.get("user-agent");
    const ipAddress = req.ip;
    try {
      const session = await authService.createSession(
        challengeId,
        otp,
        userAgent,
        ipAddress,
      );
      const { accessToken, refreshToken, account } = session;

      res.cookie("refresh_token", refreshToken, {
        httpOnly: true,
        secure: false, // HTTP
        sameSite: "lax",
        path: "/",
        maxAge: 1000 * 60 * 60 * 24 * 7,
      });

      return sendResponse(
        res,
        ResponseBuilder.success(200, Messages.SESSION_CREATED, {
          accessToken,
          account,
        }),
      );
    } catch (err: any) {
      if (err instanceof HttpError) {
        return sendResponse(
          res,
          ResponseBuilder.error(err.status, err.message, err.details),
        );
      }

      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR, err),
      );
    }
  }

  async getSession(req: Request<{}, {}, OtpDto>, res: Response) {
    const token = req.cookies.refresh_token;

    if (!token) {
      return sendResponse(
        res,
        ResponseBuilder.error(401, Messages.TOKEN_MISSING, {
          authenticated: false,
        }),
      );
    }

    try {
      const userAgent = req.get("user-agent");
      const ipAddress = req.ip;

      const response = await authService.getSession(
        token,
        userAgent,
        ipAddress,
      );

      return sendResponse(res, ResponseBuilder.success(200, "", response));
    } catch (err: any) {
      if (err instanceof HttpError) {
        return sendResponse(
          res,
          ResponseBuilder.error(err.status, err.message, err.details),
        );
      }

      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR, err),
      );
    }
  }

  async refresh(req: Request, res: Response) {
    const token = req.cookies.refresh_token;

    if (!token) {
      return sendResponse(
        res,
        ResponseBuilder.error(401, Messages.TOKEN_MISSING),
      );
    }

    try {
      const newAccessToken = await authService.refresh(token);

      return sendResponse(
        res,
        ResponseBuilder.success(200, Messages.TOKEN_CREATED, {
          accessToken: newAccessToken,
        }),
      );
    } catch (err: any) {
      if (err instanceof HttpError) {
        return sendResponse(
          res,
          ResponseBuilder.error(err.status, err.message, err.details),
        );
      }

      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR, err),
      );
    }
  }

  /*   async generate2FA(req: Request, res: Response) {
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
        ResponseBuilder.success(200, Messages.TWO_FA_ACTIVATED, )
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
  } */

  async logout(req: Request<{}, {}, LogoutDto>, res: Response) {
    try {
      const token = req.cookies?.refresh_token;
      console.log("Refresh token:", token);

      if (token) {
        await authService.logout(token);
      }

      res.clearCookie("refresh_token", {
        httpOnly: true,
        secure: false, // HTTP
        sameSite: "lax",
        path: "/",
      });

      return sendResponse(
        res,
        ResponseBuilder.success(200, Messages.LOGOUT_OK),
      );
    } catch (error) {
      return sendResponse(
        res,
        ResponseBuilder.error(500, Messages.SERVER_ERROR, error),
      );
    }
  }
}

export const authController = new AuthController();
