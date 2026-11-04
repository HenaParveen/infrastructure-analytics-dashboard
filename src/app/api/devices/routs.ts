import { NextResponse } from "next/server";


import {
  errorResponse,
  PRIVATE_HEADERS,
} from "../_shared/http";


import {
  getDevicesOverview,
} from "./_server/devices.service";


export const runtime = "nodejs";


export async function GET() {
  try {
    return NextResponse.json(
      await getDevicesOverview(),
      { headers: PRIVATE_HEADERS }
    );
  } catch (error) {
    return errorResponse(error);
  }
}