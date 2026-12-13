import "server-only";
import { z } from "zod";


const schema = z.object({
  ANALYTICS_MODE: z.enum(["mock", "live"]),
  UTILIZATION_URL: z.url(),
  USAGE_HISTORY_URL: z.url(),


  ANALYTICS_TIMEOUT_MS: z.coerce.number()
    .int().min(500).max(15000).default(5000),


  ANALYTICS_MOCK_SCENARIO: z.enum([
    "success",
    "utilization-error",
    "history-error",
    "empty",
    "error",
  ]).default("success"),
});


export function getAnalyticsConfig() {
  const env = schema.parse(process.env);


  for (const value of [
    env.UTILIZATION_URL,
    env.USAGE_HISTORY_URL,
  ]) {
    const url = new URL(value);


    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      throw new Error("Invalid analytics HTTPS endpoint");
    }
  }


  if (
    env.ANALYTICS_MODE === "mock" &&
    (
      !["development", "test"].includes(
        process.env.NODE_ENV ?? ""
      ) ||
      env.UTILIZATION_URL !==
        "https://metrics.example.invalid/utilization" ||
      env.USAGE_HISTORY_URL !==
        "https://usage.example.invalid/history"
    )
  ) {
    throw new Error(
      "Analytics mocks require development/test and reserved URLs"
    );
  }


  return {
    mode: env.ANALYTICS_MODE,
    utilizationUrl: env.UTILIZATION_URL,
    historyUrl: env.USAGE_HISTORY_URL,
    timeoutMs: env.ANALYTICS_TIMEOUT_MS,
    scenario: env.ANALYTICS_MOCK_SCENARIO,
  };
}