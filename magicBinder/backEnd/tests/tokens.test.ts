import { describe, it, expect } from "vitest";
import { createAccessToken, hashToken, verifyAccessToken } from "../utils/tokens";



describe("hashToken", () => {

  it("returns the same hash for the same input", () => {

    const fakeToken = "abc123"

    const hashOne = hashToken(fakeToken);
    const hashTwo = hashToken(fakeToken);

    expect(hashOne).toBe(hashTwo);
  });

  it("does not return the raw token", () => {


    const fakeToken = "abc123"

    const hashOne = hashToken(fakeToken);

    expect(hashOne).not.toBe(fakeToken);
  });

  it("returns different hashes for different inputs", () => {


    const fakeToken = "abc123"
    const fakeTokenTwo = "DEG456"

    const hashOne = hashToken(fakeToken);
    const hashTwo = hashToken(fakeTokenTwo);

    expect(hashOne).not.toBe(hashTwo);
  });
});

  describe("createAccessToken + verifyAccessToken", () => {
    
    it("verify returns the same userId that was signed", () => {
      
      const userId = "fake-user-id";
      
      const accessToken = createAccessToken(userId);
      const result = verifyAccessToken(accessToken);

      expect(result).toBe(userId);
    });

  });