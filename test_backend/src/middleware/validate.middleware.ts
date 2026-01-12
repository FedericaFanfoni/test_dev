import { NextFunction, Request, Response } from "express";
import { ZodError, z } from "zod";
import { ResponseBuilder } from "../utils/httpResponse";
import { Messages } from "../utils/messages";
import { sendResponse } from "../utils/sendResponse";

export const validateBodyRequest = (schema: z.ZodTypeAny) =>
    (req: Request, res: Response, next: NextFunction) => {
        try {
            req.body = schema.parse(req.body);
            return next();
        } catch (err) {

            if (err instanceof ZodError) {
                return sendResponse(
                    res,
                    ResponseBuilder.error(
                        400,
                        Messages.VALIDATION_ERROR,
                        err.issues.map(issue => ({
                            field: issue.path.join("."),
                            message: issue.message,
                        }))
                    )
                );
            }

            return sendResponse(
                res,
                ResponseBuilder.error(500, Messages.SERVER_ERROR)
            );
        }
    };
