import { NextFunction, Request, Response } from "express";
import { ResponseBuilder } from "../utils/httpResponse";
import { verifyToken } from "../utils/jwt";
import { Messages } from "../utils/messages";
import { sendResponse } from "../utils/sendResponse";

export const authGuard = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;

  if (!header) {
    return sendResponse(
      res,
      ResponseBuilder.error(401, Messages.TOKEN_MISSING)
    );
  }

  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return sendResponse(
      res,
      ResponseBuilder.error(401, Messages.TOKEN_INVALID_FORMAT)
    );
  }

  try {
    const decoded = verifyToken(token);
    
    (req as any).account = { id: decoded.sub };

    next();
  } catch {
    return sendResponse(
      res,
      ResponseBuilder.error(401, Messages.TOKEN_INVALID)
    );
  }
};