import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";


import { SignJWT } from "jose";
import { http, HttpResponse } from "msw";


// import { GET } from "@/app/api/devices/route";

import {
  GET as getDevicesRoute,
} from "@/app/api/devices/route";

import {
  getDevicesOverview,
} from "@/app/api/devices/_server/devices.service";


import {
  getInventoryConfig,
} from "@/app/api/devices/_server/inventory.config";


import {
  inventorySchema,
  mapInventory,
} from "@/app/api/devices/_schemas/devices.schema";


import { readJson } from "@/app/api/_shared/http";


import {
  inventoryFixture,
  DEMO_INVENTORY_USER,
} from "@/mocks/fixtures/inventory";


import { mockServer } from "@/mocks/node";

const GET = () => getDevicesRoute(
  new Request("http://localhost:3000/api/devices")
);

const cookie = vi.hoisted(() => ({
  value: "",
}));


vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () =>
      cookie.value
        ? { value: cookie.value }
        : undefined,
  }),
}));


async function signIn(
  scope = "dashboard:read",
  userId = DEMO_INVENTORY_USER
) {
  cookie.value = await new SignJWT({ scope })
    .setProtectedHeader({
      alg: "HS256",
      typ: "at+jwt",
    })
    .setSubject(userId)
    .setIssuer(process.env.AUTH_ISSUER!)
    .setAudience(process.env.AUTH_AUDIENCE!)
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(
      new TextEncoder().encode(
        process.env.MOCK_JWT_SECRET
      )
    );
}


beforeAll(() => {
  mockServer.listen({
    onUnhandledRequest: "error",
  });
});


beforeEach(() => {
  cookie.value = "";
});


afterEach(() => {
  mockServer.resetHandlers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});


afterAll(() => {
  mockServer.close();
});


describe("inventory integration", () => {
  it(
    "keeps full summary separate from the 10-row preview",
    async () => {
      await signIn();


      const response = await getDevicesRoute();


      expect(response.status).toBe(200);


      expect(
        response.headers.get("cache-control")
      ).toBe("no-store");


      const data = await response.json();


      expect(data.summary).toEqual({
        total: 12,
        online: 7,
        offline: 4,
        unknown: 1,
      });


      expect(data.devices).toHaveLength(10);


      expect(data.devices[7]).toMatchObject({
        status: "unknown",
        location: null,
      });


      expect(
        JSON.stringify(data)
      ).not.toContain(cookie.value);
    }
  );


  it(
    "rejects an anonymous request before calling upstream",
    async () => {
      const fetchSpy = vi.spyOn(
        globalThis,
        "fetch"
      );


      expect((await GET()).status).toBe(401);


      expect(fetchSpy).not.toHaveBeenCalled();
    }
  );


  it("rejects a tampered cookie", async () => {
    cookie.value = "invalid.jwt.token";


    expect((await GET()).status).toBe(401);
  });


  it(
    "rejects missing permission before calling upstream",
    async () => {
      await signIn("");


      const fetchSpy = vi.spyOn(
        globalThis,
        "fetch"
      );


      expect((await GET()).status).toBe(403);


      expect(fetchSpy).not.toHaveBeenCalled();
    }
  );


  it(
    "does not expose demo inventory to another signed-in subject",
    async () => {
      await signIn(
        "dashboard:read",
        "different-user"
      );


      expect((await GET()).status).toBe(403);
    }
  );


  it(
    "returns a genuine empty dataset without treating it as an outage",
    async () => {
      await signIn();


      vi.stubEnv(
        "INVENTORY_MOCK_SCENARIO",
        "empty"
      );


      const data =
        await getDevicesOverview();


      expect(data.devices).toEqual([]);
      expect(data.summary.total).toBe(0);
    }
  );


  it(
    "reports upstream failure rather than inventing zero counts",
    async () => {
      await signIn();


      vi.stubEnv(
        "INVENTORY_MOCK_SCENARIO",
        "error"
      );


      vi.spyOn(
        console,
        "error"
      ).mockImplementation(() => {});


      const response = await GET();


      expect(response.status).toBe(503);


      expect(
        (await response.json()).summary
      ).toBeUndefined();
    }
  );


  it(
    "reads a successful response body once and forwards the token only upstream",
    async () => {
      await signIn();


      const response = HttpResponse.json(
        inventoryFixture(10)
      );


      const textSpy = vi.spyOn(
        response,
        "text"
      );


      const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(response);


      await getDevicesOverview();


      expect(textSpy).toHaveBeenCalledTimes(1);


      expect(
        fetchSpy.mock.calls[0][1]?.headers
      ).toEqual({
        Accept: "application/json",
        Authorization: `Bearer ${cookie.value}`,
      });
    }
  );


  it("handles native fetch failures", async () => {
    await signIn();


    vi.spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(
        new TypeError("fetch failed")
      );


    await expect(
      getDevicesOverview()
    ).rejects.toMatchObject({
      status: 503,
    });
  });


  it("handles an aborted request", async () => {
    await signIn();


    vi.spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(
        new DOMException(
          "timeout",
          "TimeoutError"
        )
      );


    await expect(
      getDevicesOverview()
    ).rejects.toMatchObject({
      status: 503,
    });
  });


  it.each([
    [
      "empty JSON",
      "",
      "application/json",
    ],
    [
      "malformed JSON",
      "{broken",
      "application/json",
    ],
    [
      "HTML",
      "<html>upstream error</html>",
      "text/html",
    ],
    [
      "wrong schema",
      JSON.stringify({ devices: [] }),
      "application/json",
    ],
    [
      "oversized body",
      JSON.stringify({
        padding: "x".repeat(140000),
      }),
      "application/json",
    ],
  ])(
    "rejects %s upstream responses",
    async (_name, body, contentType) => {
      await signIn();


      mockServer.use(
        http.get(
          process.env.INVENTORY_URL!,
          () =>
            new HttpResponse(body, {
              headers: {
                "Content-Type": contentType,
              },
            })
        )
      );


      await expect(
        getDevicesOverview()
      ).rejects.toMatchObject({
        status: 502,
      });
    }
  );


  it(
    "honors the configured preview limit without changing the summary",
    async () => {
      await signIn();


      vi.stubEnv(
        "INVENTORY_PREVIEW_LIMIT",
        "3"
      );


      const data =
        await getDevicesOverview();


      expect(data.devices).toHaveLength(3);
      expect(data.summary.total).toBe(12);
    }
  );
});


describe("inventory boundary validation", () => {
  it(
    "maps provider names and null status into stable app fields",
    () => {
      const result = mapInventory(
        inventorySchema.parse(
          inventoryFixture(10)
        )
      );


      expect(result.devices[0]).toMatchObject({
        id: "dev-001",
        name: "core-router-01",
        status: "online",
      });


      expect(result.devices[7].status).toBe(
        "unknown"
      );
    }
  );


  it("rejects duplicate device IDs", () => {
    const data = structuredClone(
      inventoryFixture(10)
    );


    data.rows[1].asset_id =
      data.rows[0].asset_id;


    expect(
      inventorySchema.safeParse(data).success
    ).toBe(false);
  });


  it(
    "rejects inconsistent summary counts",
    () => {
      const data = structuredClone(
        inventoryFixture(10)
      );


      data.totals.all = 999;


      expect(
        inventorySchema.safeParse(data).success
      ).toBe(false);
    }
  );


  it(
    "rejects a preview whose status counts exceed full summary",
    () => {
      const data = structuredClone(
        inventoryFixture(10)
      );


      data.totals = {
        all: 12,
        connected: 0,
        disconnected: 12,
        unreported: 0,
      };


      expect(
        inventorySchema.safeParse(data).success
      ).toBe(false);
    }
  );


  it(
    "rejects production mock mode and insecure endpoints",
    () => {
      vi.stubEnv(
        "NODE_ENV",
        "production"
      );


      expect(
        () => getInventoryConfig()
      ).toThrow(
        "Mock inventory is forbidden"
      );


      vi.stubEnv(
        "INVENTORY_MODE",
        "live"
      );


      vi.stubEnv(
        "INVENTORY_URL",
        "http://inventory.example.invalid/overview"
      );


      expect(
        () => getInventoryConfig()
      ).toThrow("HTTPS");
    }
  );


  it(
    "rejects empty JSON through the supplied HTTP helper",
    async () => {
      await expect(
        readJson(new Response("  "))
      ).rejects.toMatchObject({
        status: 400,
      });
    }
  );


  it(
    "measures the supplied helper limit in UTF-8 bytes",
    async () => {
      await expect(
        readJson(
          new Response(
            JSON.stringify("éé")
          ),
          5
        )
      ).rejects.toMatchObject({
        status: 413,
      });
    }
  );
});