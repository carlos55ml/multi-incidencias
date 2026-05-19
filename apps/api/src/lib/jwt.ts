import jwt, { type SignOptions } from "jsonwebtoken";
import type { JwtPayload } from "@app/shared";

const secret = process.env.JWT_SECRET;
const expiresIn = (process.env.JWT_EXPIRES_IN ?? "1h") as SignOptions["expiresIn"];

export function signToken(payload: JwtPayload): string {
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign(payload, secret, { expiresIn });
}

export function verifyToken(token: string): JwtPayload {
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.verify(token, secret) as JwtPayload;
}
