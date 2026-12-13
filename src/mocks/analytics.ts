import "server-only";


import { delay, http, HttpResponse } from "msw";


import { ApiError } from "@/app/api/_shared/http";
import { verifyAccessToken } from "@/app/api/auth/_server/jwt";
import { getAnalyticsConfig } from "@/app/api/analytics/_server/analytics.config";
import { DASHBOARD_PERMISSION } from "@/constants/routes";
import { DEMO_INVENTORY_USER } from "./fixtures/inventory";


function analyticsHandler(
  url: string,
  name: "utilization" | "history",
  payload: Record<string, unknown>
) {
  return http.get(url, async ({ request }) => {
    const config = getAnalyticsConfig();


    if (config.mode !== "mock") {
      return new HttpResponse(null, { status: 503 });
    }


    const token = request.headers
      .get("authorization")
      ?.match(/^Bearer (.+)$/)?.[1];


    if (!token) {
      return new HttpResponse(null, { status: 401 });
    }


    try {
      const session = await verifyAccessToken(token);


      if (
        session.user.id !== DEMO_INVENTORY_USER ||
        !session.permissions.includes(DASHBOARD_PERMISSION)
      ) {
        return new HttpResponse(null, { status: 403 });
      }
    } catch (error) {
      return new HttpResponse(null, {
        status: error instanceof ApiError ? error.status : 503,
      });
    }


    await delay(250);


    if (
      config.scenario === "error" ||
      config.scenario === `${name}-error`
    ) {
      return new HttpResponse(null, { status: 503 });
    }


    return HttpResponse.json(
      name === "history" && config.scenario === "empty"
        ? { points: [] }
        : payload
    );
  });
}


export const analyticsHandlers = [
  analyticsHandler(
    "https://metrics.example.invalid/utilization",
    "utilization",
    {
      cpu_pct: 37.5,
      memory_pct: 64.2,
      measured_at: "2026-11-06T09:00:00Z",
    }
  ),


  analyticsHandler(
    "https://usage.example.invalid/history",
    "history",
    {
      points: [
        { date: "2026-11-01", requests: 1200 },
        { date: "2026-11-02", requests: 1450 },
        { date: "2026-11-03", requests: 1380 },
        { date: "2026-11-04", requests: 1620 },
        { date: "2026-11-05", requests: 1780 },
        { date: "2026-11-06", requests: 1690 },
      ],
    }
  ),
];