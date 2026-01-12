import crypto from "crypto";
import jwt from "jsonwebtoken";

export const generateAccessToken = (accountId: string) => {
  return jwt.sign(
    { sub: accountId },
    process.env.JWT_SECRET!,
    { expiresIn: "15m" }
  );
};

export const generateRefreshToken = (accountId: string) => {
  return jwt.sign(
    { sub: accountId },
    process.env.JWT_SECRET!, {
    expiresIn: "7d"
  });
};

export const generateTemporaryToken = (accountId: string) => {
  return jwt.sign(
    { sub: accountId },
    process.env.JWT_SECRET!,
    { expiresIn: "24h" }
  );
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_SECRET!);
};

export const hashToken = (token: string) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};