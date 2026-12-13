import { NextResponse } from "next/server";


import {
  ApiError,
  errorResponse,
  PRIVATE_HEADERS,
} from "../_shared/http";


import { getDevicesOverview } from "./_server/devices.service";
import { parseDeviceQuery } from "./_schemas/devices-query.schema";


export const runtime = "nodejs";


export async function GET(request: Request) {
  try {
    const parsed = parseDeviceQuery(
      new URL(request.url).searchParams
    );


    if (!parsed.success) {
      throw new ApiError(400, "INVALID_DEVICE_QUERY");
    }


    return NextResponse.json(
      await getDevicesOverview(parsed.data),
      { headers: PRIVATE_HEADERS }
    );
  } catch (error) {
    return errorResponse(error);
  }
}