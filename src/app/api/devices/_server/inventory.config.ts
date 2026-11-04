import "server-only";


import { z } from "zod";
import { MAX_DEVICE_PREVIEW } from "../_contracts/devices.types";


const schema = z.object({
  INVENTORY_MODE: z.enum(["mock", "live"]),
  INVENTORY_URL: z.url(),


  INVENTORY_PREVIEW_LIMIT: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_DEVICE_PREVIEW)
    .default(10),


  INVENTORY_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(500)
    .max(15000)
    .default(5000),


  INVENTORY_MOCK_SCENARIO: z
    .enum(["success", "empty", "error"])
    .default("success"),
});


export function getInventoryConfig() {
  const env = schema.parse(process.env);
  const url = new URL(env.INVENTORY_URL);


  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.hash ||
    url.search
  ) {
    throw new Error(
      "Invalid inventory HTTPS endpoint"
    );
  }


  if (env.INVENTORY_MODE === "mock") {
    if (
      !["development", "test"].includes(
        process.env.NODE_ENV ?? ""
      )
    ) {
      throw new Error(
        "Mock inventory is forbidden outside development/test"
      );
    }


    if (
      url.href !==
      "https://inventory.example.invalid/overview"
    ) {
      throw new Error(
        "Mock inventory must use its reserved test URL"
      );
    }
  }


  return {
    mode: env.INVENTORY_MODE,
    url: url.href,
    limit: env.INVENTORY_PREVIEW_LIMIT,
    timeoutMs: env.INVENTORY_TIMEOUT_MS,
    scenario: env.INVENTORY_MOCK_SCENARIO,
  };
}