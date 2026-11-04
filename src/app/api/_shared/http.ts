import "server-only";
import { NextResponse } from "next/server";


export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string
  ) {
    super(code);
  }
}


export function assertBrowserMutation(
  request: Request,
  allowedOrigin: string
) {
  const site = request.headers.get("sec-fetch-site");


  if (
    request.headers.get("origin") !== allowedOrigin ||
    (site !== null && site !== "same-origin")
  ) {
    throw new ApiError(403, "ORIGIN_NOT_ALLOWED");
  }


  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim();


  if (contentType !== "application/json") {
    throw new ApiError(415, "JSON_REQUIRED");
  }
}


export async function readJson(
  body: Pick<Request, "text"> | Pick<Response, "text">,
  limit = 4096
): Promise<unknown> {
  const text = await body.text();


  if (!text.trim()) {
    throw new ApiError(400, "INVALID_JSON");
  }


  const bytes = new TextEncoder().encode(text).length;


  if (bytes > limit) {
    throw new ApiError(413, "BODY_TOO_LARGE");
  }


  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(400, "INVALID_JSON");
  }
}


export const PRIVATE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};


export function errorResponse(error: unknown) {
  const status = error instanceof ApiError
    ? error.status
    : 503;


  const code = error instanceof ApiError
    ? error.code
    : "SERVICE_UNAVAILABLE";


  const requestId = crypto.randomUUID();


  if (status >= 500) {
    console.error(JSON.stringify({
      event: "auth_request_failed",
      requestId,
      status,
    }));
  }


  return NextResponse.json(
    { error: code, requestId },
    { status, headers: PRIVATE_HEADERS }
  );
}