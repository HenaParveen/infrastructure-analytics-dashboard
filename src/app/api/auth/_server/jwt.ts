import "server-only";


import {
  createRemoteJWKSet,
  errors,
  jwtVerify,
} from "jose";


import { getAuthConfig } from "../../_shared/env";
import { ApiError } from "../../_shared/http";
import { claimsSchema } from "../_schemas/auth.schema";


const keySets = new Map<
  string,
  ReturnType<typeof createRemoteJWKSet>
>();


function getKeySet(url: string, timeoutMs: number) {
  if (!keySets.has(url)) {
    keySets.set(
      url,
      createRemoteJWKSet(new URL(url), {
        timeoutDuration: timeoutMs,
      })
    );
  }


  return keySets.get(url)!;
}


export async function verifyAccessToken(token: string) {
  const config = getAuthConfig();


  if (token.length > 3500) {
    throw new ApiError(401, "INVALID_SESSION");
  }


  const options = {
    issuer: config.issuer,
    audience: config.audience,
    typ: "at+jwt",
    requiredClaims: ["sub", "exp", "iat"],
    maxTokenAge: config.sessionSeconds,
  };


  try {
    const { payload } = config.mode === "mock"
      ? await jwtVerify(
          token,
          new TextEncoder().encode(
            config.mock.MOCK_JWT_SECRET
          ),
          {
            ...options,
            algorithms: ["HS256"],
          }
        )
      : await jwtVerify(
          token,
          getKeySet(config.jwksUrl, config.timeoutMs),
          {
            ...options,
            algorithms: ["RS256"],
          }
        );


    const claims = claimsSchema.safeParse(payload);


    if (!claims.success) {
      throw new ApiError(401, "INVALID_SESSION");
    }


    return {
      user: {
        id: claims.data.sub,
        name: claims.data.name ?? claims.data.sub,
      },


      permissions: claims.data.scope
        .split(/\s+/)
        .filter(Boolean),


      expiresAt: Math.min(
        claims.data.exp,
        claims.data.iat + config.sessionSeconds
      ),
    };
  } catch (error) {
    if (
      error instanceof errors.JOSEError &&
      !(error instanceof errors.JWKSTimeout)
    ) {
      throw new ApiError(401, "INVALID_SESSION");
    }


    throw error;
  }
}