import { Response } from "express";
import { HttpResponse } from "./httpResponse";

export function sendResponse(res: Response, response: HttpResponse) {
  return res.status(response.status).json(response);
};