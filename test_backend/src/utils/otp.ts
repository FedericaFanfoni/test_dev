import crypto from "crypto";
import bcrypt from "bcryptjs";

export function generateOTP(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export async function compareOtp(
  otp: string,
  hashedOtp: string
): Promise<boolean> {
  return bcrypt.compare(otp, hashedOtp);
}
