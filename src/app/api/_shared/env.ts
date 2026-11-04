import "server-only";
import { z } from "zod";


const schema = z.object({
  AUTH_MODE: z.enum(["mock", "rest"]),


  APP_ORIGIN: z.url(),
  AUTH_LOGIN_URL: z.url(),
  AUTH_ISSUER: z.url(),
  AUTH_AUDIENCE: z.string().min(1),


  AUTH_SESSION_SECONDS: z.coerce
    .number()
    .int()
    .min(1)
    .max(900)
    .default(900),


  AUTH_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(500)
    .max(15000)
    .default(5000),
});


function httpsUrl(value: string) {
  const url = new URL(value);


  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.hash
  ) {
    throw new Error("Invalid HTTPS auth configuration");
  }


  return value;
}


export function getAuthConfig() {
  const env = schema.parse(process.env);
  const originUrl = new URL(env.APP_ORIGIN);
  const isProduction = process.env.NODE_ENV === "production";


  if (
    originUrl.username ||
    originUrl.password ||
    originUrl.search ||
    originUrl.hash ||
    originUrl.pathname !== "/" ||
    (
      originUrl.protocol !== "https:" &&
      (
        isProduction ||
        originUrl.protocol !== "http:" ||
        originUrl.hostname !== "localhost"
      )
    )
  ) {
    throw new Error(
      "APP_ORIGIN must be an HTTPS origin, or localhost in development"
    );
  }


  const common = {
    origin: originUrl.origin,
    loginUrl: httpsUrl(env.AUTH_LOGIN_URL),
    issuer: httpsUrl(env.AUTH_ISSUER),
    audience: env.AUTH_AUDIENCE,
    sessionSeconds: env.AUTH_SESSION_SECONDS,
    timeoutMs: env.AUTH_TIMEOUT_MS,
    secureCookie: originUrl.protocol === "https:",
  };


  if (env.AUTH_MODE === "mock") {
    if (
      !["development", "test"].includes(process.env.NODE_ENV ?? "")
    ) {
      throw new Error(
        "Mock identity is forbidden outside development/test"
      );
    }


    if (
      common.issuer !== "https://identity.example.invalid" ||
      common.loginUrl !== "https://identity.example.invalid/login"
    ) {
      throw new Error(
        "Mock identity must use the reserved test URLs"
      );
    }


    const mock = z.object({
      MOCK_JWT_SECRET: z.string().regex(/^[a-f0-9]{64}$/i),
      MOCK_USER_EMAIL: z.email(),
      MOCK_USER_PASSWORD: z.string().min(12).max(256),
    }).parse(process.env);


    return {
      ...common,
      mode: "mock" as const,
      mock,
    };
  }


  const jwksUrl = httpsUrl(
    z.url().parse(process.env.AUTH_JWKS_URL)
  );


  return {
    ...common,
    mode: "rest" as const,
    jwksUrl,
  };
}