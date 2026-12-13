import { NextResponse } from "next/server";


import {
  errorResponse,
  PRIVATE_HEADERS,
} from "../_shared/http";


import {
  getAnalyticsOverview,
} from "./_server/analytics.service";


export const runtime = "nodejs";


export async function GET() {
  try {
    return NextResponse.json(
      await getAnalyticsOverview(),
      { headers: PRIVATE_HEADERS }
    );
  } catch (error) {
    return errorResponse(error);
  }
}