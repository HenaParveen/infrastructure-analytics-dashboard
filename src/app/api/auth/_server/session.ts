import "server-only";


import { cookies } from "next/headers";
import type { NextResponse } from "next/server";


import { getAuthConfig } from "../../_shared/env";
import { ApiError } from "../../_shared/http";
import { verifyAccessToken } from "./jwt";


export function sessionCookie() {
  const config = getAuthConfig();


  return {
    name: config.secureCookie
      ? "__Host-ia_session"
      : "ia_session",


    options: {
      httpOnly: true,
      secure: config.secureCookie,
      sameSite: "lax" as const,
      path: "/",
    },
  };
}


export function setSession(
  response: NextResponse,
  token: string,
  expiresAt: number
) {
  const cookie = sessionCookie();


  const maxAge =
    expiresAt - Math.floor(Date.now() / 1000);


  if (maxAge <= 0) {
    throw new ApiError(401, "INVALID_SESSION");
  }


  response.cookies.set(cookie.name, token, {
    ...cookie.options,
    maxAge,
    expires: new Date(expiresAt * 1000),
  });
}


export function clearSession(
  response: NextResponse
) {
  const cookie = sessionCookie();


  response.cookies.set(cookie.name, "", {
    ...cookie.options,
    maxAge: 0,
    expires: new Date(0),
  });
}


export async function readSessionToken(
  token?: string
) {
  if (!token) return null;


  try {
    return await verifyAccessToken(token);
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 401
    ) {
      return null;
    }


    throw error;
  }
}


export async function getSession() {
  const store = await cookies();


  return readSessionToken(
    store.get(sessionCookie().name)?.value
  );
}