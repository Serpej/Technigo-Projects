import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: {
      JWT_SECRET: "test-secret-do-not-use-in-production",
      ACCESS_TOKEN_EXPIRES_IN: "15m",
      FRONTEND_URL: "http://localhost:5173"
    },
  },
});