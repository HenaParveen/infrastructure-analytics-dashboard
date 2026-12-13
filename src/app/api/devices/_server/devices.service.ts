import "server-only";


import { cookies } from "next/headers";


import { DASHBOARD_PERMISSION } from "@/constants/routes";


import {
  getSession,
  sessionCookie,
} from "../../auth/_server/session";


import {
  ApiError,
  readJson,
} from "../../_shared/http";


import {
  inventorySchema,
  mapInventory,
} from "../_schemas/devices.schema";


import {
  DEFAULT_DEVICE_QUERY,
  type DeviceQuery,
  type DevicesOverview,
} from "../_contracts/devices.types";


import {
  deviceQueryParams,
  parseDeviceQuery,
} from "../_schemas/devices-query.schema";


import { getInventoryConfig } from "./inventory.config";


const MAX_RESPONSE_BYTES = 128 * 1024;


export async function getDevicesOverview(
  input: DeviceQuery = DEFAULT_DEVICE_QUERY
): Promise<DevicesOverview> {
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


  const parsed = parseDeviceQuery(input);


  if (!parsed.success) {
    throw new ApiError(400, "INVALID_DEVICE_QUERY");
  }


  const query = parsed.data;
  const config = getInventoryConfig();


  const url = new URL(config.url);
  url.search = deviceQueryParams(query).toString();
  url.searchParams.set("limit", String(config.limit));


  let response: Response;


  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(config.timeoutMs),
    });
  } catch {
    throw new ApiError(503, "INVENTORY_UNAVAILABLE");
  }


  if (response.status === 403) {
    throw new ApiError(403, "INVENTORY_ACCESS_DENIED");
  }


  if (response.status === 401) {
    throw new ApiError(502, "INVENTORY_TOKEN_REJECTED");
  }


  if (!response.ok) {
    throw new ApiError(503, "INVENTORY_UNAVAILABLE");
  }


  try {
    const contentType = response.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();


    const length = Number(
      response.headers.get("content-length") ?? 0
    );


    if (
      contentType !== "application/json" ||
      length > MAX_RESPONSE_BYTES
    ) {
      throw new Error("Unexpected inventory response");
    }


    // Keep the existing corrected reader. One body read only.
    const payload = inventorySchema.parse(
      await readJson(response, MAX_RESPONSE_BYTES)
    );


    if (
      payload.pagination.limit !== config.limit ||
      payload.pagination.page !== Math.min(
        query.page,
        payload.pagination.pages
      )
    ) {
      throw new Error("Mismatched inventory page");
    }


    const data = mapInventory(payload);


    const available = query.status === "all"
      ? data.summary.total
      : data.summary[query.status];


    if (
      data.pagination.totalItems > available ||
      (!query.q && data.pagination.totalItems !== available) ||
      (
        query.status !== "all" &&
        data.devices.some(
          device => device.status !== query.status
        )
      )
    ) {
      throw new Error("Mismatched inventory filter");
    }


    return {
      ...data,
      source: config.mode,
    };
  } catch {
    throw new ApiError(502, "INVALID_INVENTORY_RESPONSE");
  }
}