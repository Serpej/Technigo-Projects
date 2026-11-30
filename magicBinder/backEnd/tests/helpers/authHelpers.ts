import request from "supertest";
import type { Response } from "supertest";
import { app } from "../../app";

const REFRESH_COOKIE_NAME = "refreshToken";

export const testUser = {
  name: "validTestName",
  email: "validtest@test.com",
  password: "validTestPassword123",
};

export const signUp = () => {
  return request(app).post("/users").send(testUser);
};

export const getRefreshCookie = (response: Response): string | undefined => {
  const setCookie: unknown = response.headers["set-cookie"];

  if (!Array.isArray(setCookie)) {
    return undefined;
  }

  return setCookie.find((cookie: string) => cookie.startsWith(`${REFRESH_COOKIE_NAME}=`));
};

export const toCookieHeader = (setCookieLine: string): string => {
  return setCookieLine.split(";")[0] ?? "";
};

export const getCookieValue = (setCookieLine: string): string => {
  return toCookieHeader(setCookieLine).slice(REFRESH_COOKIE_NAME.length + 1);
};