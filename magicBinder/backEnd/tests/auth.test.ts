import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { app } from "../app";
import { User } from "../models/User";
import { hashToken } from "../utils/tokens";
import {
  testUser,
  signUp,
  getRefreshCookie,
  toCookieHeader,
  getCookieValue,
} from "./helpers/authHelpers";

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer?.stop();
});

const CLEARED_COOKIE_DATE = "Expires=Thu, 01 Jan 1970";

describe("POST /users (signup cookie)", () => {
  it("sets an httpOnly refresh cookie and does not put the refresh token in the body", async () => {
    //Act
    const response = await signUp();
    const cookie = getRefreshCookie(response);

    //Assert
    expect(response.status).toBe(201);
    expect(cookie).toBeDefined();
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Path=/users");
    expect(response.body).toHaveProperty("accessToken");
    expect(response.body).not.toHaveProperty("refreshToken");
  });

  it("stores a hash of the refresh token in the database, not the raw token", async () => {
    //Act
    const response = await signUp();
    const cookie = getRefreshCookie(response);

    if (!cookie) {
      throw new Error("No refresh cookie was set");
    }

    //Assert
    const rawToken = getCookieValue(cookie);
    const user = await User.findOne({ email: testUser.email }).select("+refreshToken");

    expect(user?.refreshToken).toBe(hashToken(rawToken));
    expect(user?.refreshToken).not.toBe(rawToken);
  });
});

describe("POST /users/login", () => {
  it("returns 200, an accessToken and a refresh cookie on correct credentials", async () => {
    //Arrange
    await signUp();

    //Act
    const response = await request(app)
      .post("/users/login")
      .send({ email: testUser.email, password: testUser.password });

    //Assert
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("accessToken");
    expect(response.body).not.toHaveProperty("refreshToken");
    expect(getRefreshCookie(response)).toContain("HttpOnly");
  });

  it("returns 401 and sets no cookie on wrong password", async () => {
    //Arrange
    await signUp();

    //Act
    const response = await request(app)
      .post("/users/login")
      .send({ email: testUser.email, password: "wrongPassword123" });

    //Assert
    expect(response.status).toBe(401);
    expect(getRefreshCookie(response)).toBeUndefined();
  });
});

describe("POST /users/refresh", () => {
  it("returns 200, a new accessToken and a new (rotated) refresh cookie", async () => {
    //Arrange
    const signUpResponse = await signUp();
    const oldCookie = getRefreshCookie(signUpResponse);

    if (!oldCookie) {
      throw new Error("No refresh cookie was set");
    }

    //Act
    const response = await request(app)
      .post("/users/refresh")
      .set("Cookie", toCookieHeader(oldCookie));

    //Assert
    const newCookie = getRefreshCookie(response);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("accessToken");
    expect(newCookie).toBeDefined();
    expect(newCookie).not.toBe(oldCookie);
  });

  it("returns 401 when the old refresh token is reused after rotation", async () => {
    //Arrange
    const signUpResponse = await signUp();
    const oldCookie = getRefreshCookie(signUpResponse);

    if (!oldCookie) {
      throw new Error("No refresh cookie was set");
    }

    await request(app)
      .post("/users/refresh")
      .set("Cookie", toCookieHeader(oldCookie));

    //Act
    const response = await request(app)
      .post("/users/refresh")
      .set("Cookie", toCookieHeader(oldCookie));

    //Assert
    expect(response.status).toBe(401);
  });

  it("returns 401 and clears the cookie when no cookie is sent", async () => {
    //Act
    const response = await request(app).post("/users/refresh");

    //Assert
    expect(response.status).toBe(401);
    expect(getRefreshCookie(response)).toContain(CLEARED_COOKIE_DATE);
  });

  it("returns 401 and clears the cookie when the cookie is garbage", async () => {
    //Act
    const response = await request(app)
      .post("/users/refresh")
      .set("Cookie", "refreshToken=garbage");

    //Assert
    expect(response.status).toBe(401);
    expect(getRefreshCookie(response)).toContain(CLEARED_COOKIE_DATE);
  });

  it("returns 401 when the refresh token has expired", async () => {
    //Arrange
    const signUpResponse = await signUp();
    const cookie = getRefreshCookie(signUpResponse);

    if (!cookie) {
      throw new Error("No refresh cookie was set");
    }

    await User.updateOne(
      { email: testUser.email },
      { $set: { refreshTokenExpiresAt: new Date(Date.now() - 1000) } }
    );

    //Act
    const response = await request(app)
      .post("/users/refresh")
      .set("Cookie", toCookieHeader(cookie));

    //Assert
    expect(response.status).toBe(401);
  });
});

describe("POST /users/logout", () => {
  it("returns 204, clears the cookie and removes the refresh token from the database", async () => {
    //Arrange
    const signUpResponse = await signUp();
    const cookie = getRefreshCookie(signUpResponse);

    if (!cookie) {
      throw new Error("No refresh cookie was set");
    }

    //Act
    const response = await request(app)
      .post("/users/logout")
      .set("Cookie", toCookieHeader(cookie));

    //Assert
    const user = await User.findOne({ email: testUser.email })
      .select("+refreshToken +refreshTokenExpiresAt");

    expect(response.status).toBe(204);
    expect(getRefreshCookie(response)).toContain(CLEARED_COOKIE_DATE);
    expect(user?.refreshToken).toBeUndefined();
    expect(user?.refreshTokenExpiresAt).toBeUndefined();
  });

  it("returns 204 even when no cookie is sent", async () => {
    //Act
    const response = await request(app).post("/users/logout");

    //Assert
    expect(response.status).toBe(204);
  });

  it("makes the old refresh token unusable for /refresh", async () => {
    //Arrange
    const signUpResponse = await signUp();
    const cookie = getRefreshCookie(signUpResponse);

    if (!cookie) {
      throw new Error("No refresh cookie was set");
    }

    await request(app)
      .post("/users/logout")
      .set("Cookie", toCookieHeader(cookie));

    //Act
    const response = await request(app)
      .post("/users/refresh")
      .set("Cookie", toCookieHeader(cookie));

    //Assert
    expect(response.status).toBe(401);
  });
});

describe("authenticateUser middleware (GET /users/:userName)", () => {
  it("lets a request with a valid access token through", async () => {
    //Arrange
    const signUpResponse = await signUp();
    const accessToken: string = signUpResponse.body.accessToken;

    //Act
    const response = await request(app)
      .get(`/users/${testUser.name}`)
      .set("Authorization", `Bearer ${accessToken}`);

    //Assert
    expect(response.status).toBe(200);
  });

  it("returns 401 when the Authorization header is missing", async () => {
    //Act
    const response = await request(app).get(`/users/${testUser.name}`);

    //Assert
    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ loggedOut: true });
  });

  it("returns 401 when the access token is invalid", async () => {
    //Act
    const response = await request(app)
      .get(`/users/${testUser.name}`)
      .set("Authorization", "Bearer not-a-real-token");

    //Assert
    expect(response.status).toBe(401);
  });

  it("returns 401 when the token belongs to a deleted user", async () => {
    //Arrange
    const signUpResponse = await signUp();
    const accessToken: string = signUpResponse.body.accessToken;

    await User.deleteMany({});

    //Act
    const response = await request(app)
      .get(`/users/${testUser.name}`)
      .set("Authorization", `Bearer ${accessToken}`);

    //Assert
    expect(response.status).toBe(401);
  });
});