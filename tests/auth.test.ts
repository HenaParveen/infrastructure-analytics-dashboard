import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";


import { NextRequest } from "next/server";


import {
  exportJWK,
  generateKeyPair,
  SignJWT,
} from "jose";


import {
  http,
  HttpResponse,
} from "msw";


import {
  POST as login,
} from "@/app/api/auth/login/route";


import {
  POST as logout,
} from "@/app/api/auth/logout/route";


import {
  GET as me,
} from "@/app/api/auth/me/route";


import {
  verifyAccessToken,
} from "@/app/api/auth/_server/jwt";


import {
  getAuthConfig,
} from "@/app/api/_shared/env";


import {
  loginSchema,
} from "@/app/api/auth/_schemas/auth.schema";


import { readJson } from "@/app/api/_shared/http";
import { mockServer } from "@/mocks/node";


beforeAll(() => {
  mockServer.listen({
    onUnhandledRequest: "error",
  });
});


afterEach(() => {
  mockServer.resetHandlers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});


afterAll(() => {
  mockServer.close();
});


const credentials = {
  email: "analyst@example.com",
  password: "Local-demo-only-2026!",
};


function request(
  body: unknown = credentials,
  headers: Record<string, string> = {}
) {
  return new Request(
    "http://localhost:3000/api/auth/login",
    {
      method: "POST",


      headers: {
        Origin: "http://localhost:3000",
        "Content-Type": "application/json",
        ...headers,
      },


      body: JSON.stringify(body),
    }
  );
}


async function token(
  overrides: Record<string, unknown> = {},
  algorithm = "HS256"
) {
  const now = Math.floor(
    Date.now() / 1000
  );


  return new SignJWT({
    sub: "test-user",
    name: "Test Analyst",
    scope: "dashboard:read",
    iss: process.env.AUTH_ISSUER,
    aud: process.env.AUTH_AUDIENCE,
    iat: now,
    exp: now + 60,
    ...overrides,
  })
    .setProtectedHeader({
      alg: algorithm,
      typ: "at+jwt",
    })
    .sign(
      new TextEncoder().encode(
        process.env.MOCK_JWT_SECRET
      )
    );
}


describe("login API and session", () => {
  it("parses JSON request bodies without consuming the stream twice", async () => {
    const payload = {
      email: "analyst@example.com",
      password: "Local-demo-only-2026!",
    };

    const request = new Request(
      "http://localhost:3000/api/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    await expect(readJson(request, 4096)).resolves.toEqual(payload);
  });

  it(
    "accepts test credentials, sets HttpOnly cookie, and returns safe user data",
    async () => {
      const response = await login(
        request()
      );


      expect(response.status).toBe(204);
      expect(await response.text()).toBe("");


      const cookie =
        response.headers.get("set-cookie")!;


      expect(cookie).toContain("HttpOnly");
      expect(cookie).toContain("SameSite=lax");


      expect(
        response.headers.get("cache-control")
      ).toBe("no-store");


      const current = await me(
        new NextRequest(
          "http://localhost:3000/api/auth/me",
          {
            headers: {
              Cookie: cookie.split(";")[0],
            },
          }
        )
      );


      expect(current.status).toBe(200);


      expect(await current.json()).toEqual({
        user: {
          id: "demo-analyst-001",
          name: "Demo Analyst",
        },
      });
    }
  );


  it(
    "rejects an incorrect password without creating a session",
    async () => {
      const response = await login(
        request({
          ...credentials,
          password: "wrong",
        })
      );


      expect(response.status).toBe(401);


      expect(
        response.headers.has("set-cookie")
      ).toBe(false);
    }
  );


  it("rejects invalid fields", async () => {
    const response = await login(
      request({
        email: "invalid",
        password: "",
      })
    );


    expect(response.status).toBe(400);
  });


  it(
    "rejects a cross-origin mutation",
    async () => {
      const response = await login(
        request(credentials, {
          Origin: "https://attacker.invalid",
        })
      );


      expect(response.status).toBe(403);
    }
  );


  it(
    "rejects a mutation without Origin",
    async () => {
      const input = request();
      input.headers.delete("Origin");


      expect(
        (await login(input)).status
      ).toBe(403);
    }
  );


  it(
    "rejects cross-site Fetch Metadata",
    async () => {
      const response = await login(
        request(credentials, {
          "sec-fetch-site": "cross-site",
        })
      );


      expect(response.status).toBe(403);
    }
  );


  it(
    "rejects form-urlencoded requests",
    async () => {
      const response = await login(
        request(credentials, {
          "Content-Type":
            "application/x-www-form-urlencoded",
        })
      );


      expect(response.status).toBe(415);
    }
  );


  it("rejects oversized input", async () => {
    const response = await login(
      request({
        ...credentials,
        extra: "x".repeat(5000),
      })
    );


    expect(response.status).toBe(413);
  });


  it(
    "returns 401 for an anonymous API request",
    async () => {
      const response = await me(
        new NextRequest(
          "http://localhost:3000/api/auth/me"
        )
      );


      expect(response.status).toBe(401);
    }
  );


  it(
    "clears the cookie on logout, even if it already expired",
    async () => {
      const response = await logout(
        request({})
      );


      expect(response.status).toBe(204);


      expect(
        response.headers.get("set-cookie")
      ).toContain("Max-Age=0");
    }
  );


  it(
    "returns a safe 503 when identity is unavailable",
    async () => {
      vi.spyOn(
        console,
        "error"
      ).mockImplementation(() => {});


      mockServer.use(
        http.post(
          process.env.AUTH_LOGIN_URL!,
          () => new HttpResponse(
            null,
            { status: 500 }
          )
        )
      );


      const response = await login(
        request()
      );


      expect(response.status).toBe(503);


      expect(
        (await response.json()).error
      ).toBe("IDENTITY_UNAVAILABLE");
    }
  );


  it(
    "rejects a malformed provider response",
    async () => {
      vi.spyOn(
        console,
        "error"
      ).mockImplementation(() => {});


      mockServer.use(
        http.post(
          process.env.AUTH_LOGIN_URL!,
          () => HttpResponse.json({
            unexpected: true,
          })
        )
      );


      expect(
        (await login(request())).status
      ).toBe(503);
    }
  );


  it(
    "does not create a session without dashboard permission",
    async () => {
      const accessToken = await token({
        scope: "",
      });


      mockServer.use(
        http.post(
          process.env.AUTH_LOGIN_URL!,
          () => HttpResponse.json({
            accessToken,
          })
        )
      );


      const response = await login(
        request()
      );


      expect(response.status).toBe(403);


      expect(
        response.headers.has("set-cookie")
      ).toBe(false);
    }
  );
});


describe("JWT verification", () => {
  it(
    "verifies the signature and maps only approved claims",
    async () => {
      const session = await verifyAccessToken(
        await token()
      );


      expect(session.user.id).toBe(
        "test-user"
      );
    }
  );


  it.each([
    ["expired", { exp: 1 }],


    [
      "wrong issuer",
      { iss: "https://wrong.invalid" },
    ],


    [
      "wrong audience",
      { aud: "different-app" },
    ],


    ["missing subject", { sub: "" }],


    [
      "future issued-at",
      {
        iat:
          Math.floor(Date.now() / 1000) +
          600,
      },
    ],
  ])(
    "rejects %s tokens",
    async (_label, overrides) => {
      await expect(
        verifyAccessToken(
          await token(overrides)
        )
      ).rejects.toMatchObject({
        status: 401,
      });
    }
  );


  it(
    "rejects a token signed with a different key",
    async () => {
      const jwt = await token();


      vi.stubEnv(
        "MOCK_JWT_SECRET",
        "b".repeat(64)
      );


      await expect(
        verifyAccessToken(jwt)
      ).rejects.toMatchObject({
        status: 401,
      });
    }
  );


  it(
    "does not accept a different algorithm",
    async () => {
      await expect(
        verifyAccessToken(
          await token({}, "HS384")
        )
      ).rejects.toMatchObject({
        status: 401,
      });
    }
  );


  it(
    "verifies the REST/JWKS path using an isolated test RSA key",
    async () => {
      vi.stubEnv("AUTH_MODE", "rest");


      vi.stubEnv(
        "AUTH_JWKS_URL",
        "https://identity.example.invalid/jwks"
      );


      const {
        publicKey,
        privateKey,
      } = await generateKeyPair("RS256");


      const jwk = {
        ...await exportJWK(publicKey),
        kid: "test-key",
        alg: "RS256",
        use: "sig",
      };


      mockServer.use(
        http.get(
          process.env.AUTH_JWKS_URL!,
          () => HttpResponse.json({
            keys: [jwk],
          })
        )
      );


      const jwt = await new SignJWT({
        scope: "dashboard:read",
      })
        .setProtectedHeader({
          alg: "RS256",
          kid: "test-key",
          typ: "at+jwt",
        })
        .setSubject("rsa-test-user")
        .setIssuer(
          process.env.AUTH_ISSUER!
        )
        .setAudience(
          process.env.AUTH_AUDIENCE!
        )
        .setIssuedAt()
        .setExpirationTime("60s")
        .sign(privateKey);


      const session =
        await verifyAccessToken(jwt);


      expect(session.user.id).toBe(
        "rsa-test-user"
      );
    }
  );
});


describe(
  "configuration and normalization",
  () => {
    it(
      "preserves password whitespace but trims email",
      () => {
        const input = loginSchema.parse({
          email: " analyst@example.com ",
          password: " password ",
        });


        expect(input.email).toBe(
          "analyst@example.com"
        );


        expect(input.password).toBe(
          " password "
        );
      }
    );


    it(
      "forbids mock identity in production",
      () => {
        vi.stubEnv(
          "NODE_ENV",
          "production"
        );


        vi.stubEnv(
          "APP_ORIGIN",
          "https://dashboard.example.com"
        );


        expect(
          () => getAuthConfig()
        ).toThrow(
          "Mock identity is forbidden"
        );
      }
    );


    it(
      "forbids a non-local HTTP origin",
      () => {
        vi.stubEnv(
          "APP_ORIGIN",
          "http://dashboard.example.com"
        );


        expect(
          () => getAuthConfig()
        ).toThrow("APP_ORIGIN");
      }
    );
  }
);