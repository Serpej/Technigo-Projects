import type { CookieOptions, Response, Request } from "express";
import { REFRESH_TOKEN_MILLISECONDS } from "./tokens";

const REFRESH_TOKEN_COOKIE_NAME = "refreshToken";

const isProduction = process.env.NODE_ENV === "production";

const refreshTokenCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/users",
};

export const setRefreshTokenCookie = (res: Response, token: string): void => {
  res.cookie(REFRESH_TOKEN_COOKIE_NAME, token, {
    ...refreshTokenCookieOptions,
    maxAge: REFRESH_TOKEN_MILLISECONDS,
  });
};

export const clearRefreshTokenCookie = (res: Response): void => {
  res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, refreshTokenCookieOptions);
};

export const getRefreshTokenCookie = (req: Request): string | undefined => {
  return req.cookies?.[REFRESH_TOKEN_COOKIE_NAME];
};