import { NextResponse } from "next/server";


import { DASHBOARD_PERMISSION } from "@/constants/routes";
import { getAuthConfig } from "../../_shared/env";


import {
  ApiError,
  assertBrowserMutation,
  errorResponse,
  PRIVATE_HEADERS,
  readJson,
} from "../../_shared/http";


import { loginSchema } from "../_schemas/auth.schema";
import { authenticate } from "../_server/identity-client";
import { verifyAccessToken } from "../_server/jwt";
import { setSession } from "../_server/session";


export const runtime = "nodejs";


export async function POST(request: Request) {
  try {
    assertBrowserMutation(
      request,
      getAuthConfig().origin
    );


    const input = loginSchema.safeParse(
      await readJson(request)
    );


    if (!input.success) {
      throw new ApiError(400, "INVALID_INPUT");
    }


    const token = await authenticate(input.data);
    const session = await verifyAccessToken(token);


    if (
      !session.permissions.includes(
        DASHBOARD_PERMISSION
      )
    ) {
      throw new ApiError(403, "ACCESS_DENIED");
    }


    const response = new NextResponse(null, {
      status: 204,
      headers: PRIVATE_HEADERS,
    });


    setSession(response, token, session.expiresAt);


    return response;
  } catch (error) {
    return errorResponse(error);
  }
}