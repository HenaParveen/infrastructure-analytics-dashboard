import { NextResponse } from "next/server";


import { getAuthConfig } from "../../_shared/env";


import {
  assertBrowserMutation,
  errorResponse,
  PRIVATE_HEADERS,
} from "../../_shared/http";


import { clearSession } from "../_server/session";


export const runtime = "nodejs";


export async function POST(request: Request) {
  try {
    assertBrowserMutation(
      request,
      getAuthConfig().origin
    );


    const response = new NextResponse(null, {
      status: 204,
      headers: PRIVATE_HEADERS,
    });


    clearSession(response);


    return response;
  } catch (error) {
    return errorResponse(error);
  }
}