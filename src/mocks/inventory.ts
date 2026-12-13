import "server-only";


import { delay, http, HttpResponse } from "msw";


import { ApiError } from "@/app/api/_shared/http";
import { verifyAccessToken } from "@/app/api/auth/_server/jwt";
import { getInventoryConfig } from "@/app/api/devices/_server/inventory.config";
import { MAX_DEVICE_PREVIEW } from "@/app/api/devices/_contracts/devices.types";
import { parseDeviceQuery } from "@/app/api/devices/_schemas/devices-query.schema";
import { DASHBOARD_PERMISSION } from "@/constants/routes";


import {
  DEMO_INVENTORY_USER,
  inventoryFixture,
} from "./fixtures/inventory";


export const inventoryHandlers = [
  http.get(
    "https://inventory.example.invalid/overview",
    async ({ request }) => {
      const config = getInventoryConfig();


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
          status: error instanceof ApiError
            ? error.status
            : 503,
        });
      }


      const params = new URL(request.url).searchParams;
      const query = parseDeviceQuery(params);
      const limit = Number(params.get("limit") ?? 10);


      if (
        !query.success ||
        params.getAll("limit").length > 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > MAX_DEVICE_PREVIEW
      ) {
        return new HttpResponse(null, { status: 400 });
      }


      await delay(500);


      if (config.scenario === "error") {
        return new HttpResponse(null, { status: 503 });
      }


      return HttpResponse.json(
        inventoryFixture(
          limit,
          config.scenario === "empty",
          query.data
        )
      );
    }
  ),
];