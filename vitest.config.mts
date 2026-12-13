import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";


export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(
        new URL("./src", import.meta.url)
      ),


      "server-only": fileURLToPath(
        new URL(
          "./tests/server-only.ts",
          import.meta.url
        )
      ),
    },
  },


  test: {
    environment: "node",


   include: [
  "tests/auth.test.ts",
  "tests/devices.test.ts",
  "tests/device-explorer.test.ts",
  ],


    env: {
      AUTH_MODE: "mock",
      APP_ORIGIN: "http://localhost:3000",


      AUTH_LOGIN_URL:
        "https://identity.example.invalid/login",


      AUTH_ISSUER:
        "https://identity.example.invalid",


      AUTH_AUDIENCE:
        "infrastructure-analytics",


      AUTH_SESSION_SECONDS: "900",
      AUTH_TIMEOUT_MS: "500",


      MOCK_JWT_SECRET: "a".repeat(64),
      MOCK_USER_EMAIL: "analyst@example.com",
      MOCK_USER_PASSWORD: "Local-demo-only-2026!",


      INVENTORY_MODE: "mock",


      INVENTORY_URL:
        "https://inventory.example.invalid/overview",


      INVENTORY_PREVIEW_LIMIT: "10",
      INVENTORY_TIMEOUT_MS: "1000",
      INVENTORY_MOCK_SCENARIO: "success",
    },
  },
});