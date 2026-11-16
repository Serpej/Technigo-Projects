import crypto from "node:crypto";
import jwt, { SignOptions } from "jsonwebtoken";

const secret = process.env.JWT_SECRET;
const accessTokenExpiringTime = (process.env.ACCESS_TOKEN_EXPIRES_IN ?? "15m") as SignOptions["expiresIn"];

if(!secret) {
    throw new Error("JWT_SECRET environment variable is not defined");
}

if(!accessTokenExpiringTime) {
    throw new Error("ACCESS_TOKEN_EXPIRES_IN environment variable is not defined");
}

const JWT_SECRET: string = secret;
const REFRESH_TOKEN_MILLISECONDS = 7 * 24 * 60 * 60 * 1000;
const JWT_ALGORITHM = "HS256";

export const createAccessToken = (userId: string): string => {
  return jwt.sign({ sub: userId }, JWT_SECRET, {
    expiresIn: accessTokenExpiringTime,
    algorithm: JWT_ALGORITHM,
  });
};

export const createRefreshToken = (): { token: string; expiresAt: Date } => {
  const token = crypto.randomBytes(64).toString("hex");
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MILLISECONDS);

  return { token, expiresAt };
};

export const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};


export const verifyAccessToken = (token: string): string => {
  const payload = jwt.verify(token, JWT_SECRET, {
    algorithms: [JWT_ALGORITHM],
  });

  if (typeof payload === "string" || !payload.sub) {
    throw new Error("Invalid token payload");
  }

  return payload.sub;
};