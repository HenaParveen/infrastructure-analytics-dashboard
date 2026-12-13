import "server-only";


import { cookies } from "next/headers";
import type { z } from "zod";


import { DASHBOARD_PERMISSION } from "@/constants/routes";
import {
  getSession,
  sessionCookie,
} from "../../auth/_server/session";


import { ApiError, readJson } from "../../_shared/http";
import { getDevicesOverview } from "../../devices/_server/devices.service";
import { getInventoryConfig } from "../../devices/_server/inventory.config";


import {
  historySchema,
  utilizationSchema,
  type AnalyticsOverview,
  type AnalyticsSource,
} from "../_schemas/analytics.schema";


import { getAnalyticsConfig } from "./analytics.config";


async function fetchSource<T>(
  url: string,
  schema: z.ZodType<T>,
  token: string,
  timeoutMs: number
) {
  let response: Response;


  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new ApiError(503, "ANALYTICS_SOURCE_UNAVAILABLE");
  }


  if (response.status === 403) {
    throw new ApiError(403, "ACCESS_DENIED");
  }


  if (response.status === 401) {
    throw new ApiError(502, "ANALYTICS_TOKEN_REJECTED");
  }


  if (!response.ok) {
    throw new ApiError(503, "ANALYTICS_SOURCE_UNAVAILABLE");
  }


  try {
    const contentType = response.headers
      .get("content-type")
      ?.split(";")[0].trim().toLowerCase();


    const length = Number(
      response.headers.get("content-length") ?? 0
    );


    if (
      contentType !== "application/json" ||
      length > 32768
    ) {
      throw new Error("Invalid response");
    }


    // Existing corrected helper: one body read.
    return schema.parse(await readJson(response, 32768));
  } catch {
    throw new ApiError(502, "INVALID_ANALYTICS_RESPONSE");
  }
}


function sourceResult<T>(
  name: string,
  result: PromiseSettledResult<T>,
  source: "mock" | "live"
): AnalyticsSource<T> {
  if (result.status === "fulfilled") {
    return { status: "ready", data: result.value, source };
  }


  const error = result.reason;


  // Never disguise access denial as partial success.
  if (
    error instanceof ApiError &&
    [401, 403].includes(error.status)
  ) {
    throw error;
  }


  console.warn(JSON.stringify({
    event: "analytics_source_failed",
    source: name,
    code: error instanceof ApiError
      ? error.code
      : "UNEXPECTED_ERROR",
  }));


  return { status: "unavailable", data: null, source };
}


export async function getAnalyticsOverview():
  Promise<AnalyticsOverview> {
  const session = await getSession();


  if (!session) {
    throw new ApiError(401, "UNAUTHENTICATED");
  }


  if (!session.permissions.includes(DASHBOARD_PERMISSION)) {
    throw new ApiError(403, "ACCESS_DENIED");
  }


  const store = await cookies();
  const token = store.get(sessionCookie().name)?.value;


  if (!token) {
    throw new ApiError(401, "UNAUTHENTICATED");
  }


  const config = getAnalyticsConfig();


  const [inventory, utilization, history] =
    await Promise.allSettled([
      getDevicesOverview().then(data => data.summary),


      fetchSource(
        config.utilizationUrl,
        utilizationSchema,
        token,
        config.timeoutMs
      ).then(data => ({
        cpuPercent: data.cpu_pct,
        memoryPercent: data.memory_pct,
        measuredAt: data.measured_at,
      })),


      fetchSource(
        config.historyUrl,
        historySchema,
        token,
        config.timeoutMs
      ).then(data => data.points),
    ] as const);


  const data: AnalyticsOverview = {
    inventory: sourceResult(
      "inventory",
      inventory,
      getInventoryConfig().mode
    ),
    utilization: sourceResult(
      "utilization",
      utilization,
      config.mode
    ),
    history: sourceResult(
      "history",
      history,
      config.mode
    ),
  };


  if (
    Object.values(data).every(
      item => item.status === "unavailable"
    )
  ) {
    throw new ApiError(503, "ANALYTICS_UNAVAILABLE");
  }


  return data;
}