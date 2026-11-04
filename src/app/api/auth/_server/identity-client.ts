import "server-only";


import { getAuthConfig } from "../../_shared/env";
import { ApiError, readJson } from "../../_shared/http";


import {
  identityResponseSchema,
  type LoginInput,
} from "../_schemas/auth.schema";


export async function authenticate(
  input: LoginInput
): Promise<string> {
  const config = getAuthConfig();


  const response = await fetch(config.loginUrl, {
    method: "POST",


    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },


    body: JSON.stringify(input),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(config.timeoutMs),
  });


  if (response.status === 401) {
    throw new ApiError(401, "INVALID_CREDENTIALS");
  }


  if (response.status === 429) {
    throw new ApiError(429, "TOO_MANY_ATTEMPTS");
  }


  if (!response.ok) {
    throw new ApiError(503, "IDENTITY_UNAVAILABLE");
  }


  try {
    return identityResponseSchema
      .parse(await readJson(response, 8192))
      .accessToken;
  } catch {
    throw new ApiError(503, "INVALID_IDENTITY_RESPONSE");
  }
}