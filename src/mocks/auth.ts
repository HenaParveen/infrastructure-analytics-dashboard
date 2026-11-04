import "server-only";


import {
  delay,
  http,
  HttpResponse,
} from "msw";


import { SignJWT } from "jose";


import { getAuthConfig } from "@/app/api/_shared/env";
import { loginSchema } from "@/app/api/auth/_schemas/auth.schema";
import { DASHBOARD_PERMISSION } from "@/constants/routes";


export const authHandlers = [
  http.post(
    "https://identity.example.invalid/login",


    async ({ request }) => {
      const config = getAuthConfig();


      if (config.mode !== "mock") {
        return new HttpResponse(null, {
          status: 503,
        });
      }


      await delay(250);


      const input = loginSchema.safeParse(
        await request.json()
      );


      if (
        !input.success ||
        input.data.email !==
          config.mock.MOCK_USER_EMAIL ||
        input.data.password !==
          config.mock.MOCK_USER_PASSWORD
      ) {
        return new HttpResponse(null, {
          status: 401,
        });
      }


      const accessToken = await new SignJWT({
        name: "Demo Analyst",
        scope: DASHBOARD_PERMISSION,
      })
        .setProtectedHeader({
          alg: "HS256",
          typ: "at+jwt",
        })
        .setSubject("demo-analyst-001")
        .setIssuer(config.issuer)
        .setAudience(config.audience)
        .setIssuedAt()
        .setExpirationTime(
          `${config.sessionSeconds}s`
        )
        .setJti(crypto.randomUUID())
        .sign(
          new TextEncoder().encode(
            config.mock.MOCK_JWT_SECRET
          )
        );


      return HttpResponse.json({
        accessToken,
      });
    }
  ),
];