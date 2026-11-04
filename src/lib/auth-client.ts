"use client";


import { AUTH_TEXT } from "@/constants/string";


export async function submitAuth(
  url: string,
  payload: unknown = {}
) {
  let response: Response;


  try {
    response = await fetch(url, {
      method: "POST",


      headers: {
        "Content-Type": "application/json",
      },


      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error(
      AUTH_TEXT.common.networkError
    );
  }


  if (!response.ok) {
    throw new Error(
        AUTH_TEXT.errors[response.status] ??
        AUTH_TEXT.common.networkError
    );
  }
}