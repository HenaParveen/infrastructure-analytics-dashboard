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


import { GET } from "@/app/api/devices/route";


import {
  DEFAULT_DEVICE_QUERY,
} from "@/app/api/devices/_contracts/devices.types";


import {
  deviceQueryParams,
  parseDeviceQuery,
} from "@/app/api/devices/_schemas/devices-query.schema";


import {
  inventorySchema,
} from "@/app/api/devices/_schemas/devices.schema";


import {
  inventoryFixture,
} from "@/mocks/fixtures/inventory";


import { mockServer } from "@/mocks/node";


const cookie = vi.hoisted(() => ({ value: "" }));


vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => cookie.value
      ? { value: cookie.value }
      : undefined,
  }),
}));


beforeAll(() => {
  mockServer.listen({ onUnhandledRequest: "error" });
});


beforeEach(async () => {
  cookie.value = await new SignJWT({
    scope: "dashboard:read",
  })
    .setProtectedHeader({
      alg: "HS256",
      typ: "at+jwt",
    })
    .setSubject("demo-analyst-001")
    .setIssuer(process.env.AUTH_ISSUER!)
    .setAudience(process.env.AUTH_AUDIENCE!)
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(
      new TextEncoder().encode(
        process.env.MOCK_JWT_SECRET
      )
    );
});


afterEach(() => {
  mockServer.resetHandlers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});


afterAll(() => {
  mockServer.close();
});


const request = (query = "") =>
  new Request(
    `http://localhost:3000/api/devices?${query}`
  );


async function overview(query = "") {
  const response = await GET(request(query));
  expect(response.status).toBe(200);
  return response.json();
}


describe("device query contract", () => {
  it("uses defaults and trims search", () => {
    expect(parseDeviceQuery({}).data)
      .toEqual(DEFAULT_DEVICE_QUERY);


    expect(
      parseDeviceQuery({ q: " Pune " }).data?.q
    ).toBe("Pune");
  });


  it.each([
    "page=0",
    "page=-1",
    "page=1.5",
    "page=abc",
    "status=broken",
    "sort=raw-sql",
  ])("rejects %s before upstream", async query => {
    const spy = vi.spyOn(globalThis, "fetch");


    expect(
      (await GET(request(query))).status
    ).toBe(400);


    expect(spy).not.toHaveBeenCalled();
  });


  it.each([
    "q=a&q=b",
    "status=all&status=online",
    "sort=name-asc&sort=name-desc",
    "page=1&page=2",
  ])("rejects duplicate values: %s", async query => {
    expect(
      (await GET(request(query))).status
    ).toBe(400);
  });


  it("rejects long and duplicate plain-object values", () => {
    expect(
      parseDeviceQuery({
        q: "x".repeat(81),
      }).success
    ).toBe(false);


    expect(
      parseDeviceQuery({
        status: ["all", "online"],
      }).success
    ).toBe(false);
  });


  it("encodes search characters and preserves filters", () => {
    const query = {
      ...DEFAULT_DEVICE_QUERY,
      q: "Pune & London+1",
      page: 2,
    };


    expect(
      parseDeviceQuery(
        deviceQueryParams(query)
      ).data
    ).toEqual(query);


    expect(
      deviceQueryParams(
        DEFAULT_DEVICE_QUERY
      ).toString()
    ).toBe("");
  });
});


describe("server-side device explorer", () => {
  it("paginates without duplicate rows", async () => {
    const first = await overview();
    const second = await overview("page=2");


    expect(first.devices).toHaveLength(10);
    expect(second.devices).toHaveLength(2);


    expect(first.pagination).toEqual({
      page: 1,
      pageSize: 10,
      totalItems: 12,
      totalPages: 2,
    });


    const ids = [
      ...first.devices,
      ...second.devices,
    ].map(device => device.id);


    expect(new Set(ids).size).toBe(12);
  });


  it("finds a device outside the old preview", async () => {
    const data = await overview("q=storage");


    expect(
      data.devices.map(
        (device: { id: string }) => device.id
      )
    ).toEqual(["dev-011"]);


    expect(data.pagination.totalItems).toBe(1);


    expect(data.summary).toEqual({
      total: 12,
      online: 7,
      offline: 4,
      unknown: 1,
    });
  });


  it("searches location case-insensitively", async () => {
    const data = await overview("q=PUNE");


    expect(data.devices).toHaveLength(2);


    expect(
      data.devices.every(
        (device: { location: string }) =>
          device.location === "Pune"
      )
    ).toBe(true);
  });


  it("combines search and status", async () => {
    const data = await overview(
      "q=Mumbai&status=offline"
    );


    expect(
      data.devices.map(
        (device: { id: string }) => device.id
      )
    ).toEqual(["dev-007"]);


    expect(data.summary.total).toBe(12);
  });


  it("paginates after status filtering", async () => {
    vi.stubEnv("INVENTORY_PREVIEW_LIMIT", "3");


    const data = await overview(
      "status=online&page=2&sort=name-desc"
    );


    expect(data.pagination).toEqual({
      page: 2,
      pageSize: 3,
      totalItems: 7,
      totalPages: 3,
    });


    expect(data.devices).toHaveLength(3);


    expect(
      data.devices.every(
        (device: { status: string }) =>
          device.status === "online"
      )
    ).toBe(true);
  });


  it("supports unknown filtering", async () => {
    const data = await overview("status=unknown");


    expect(data.devices).toMatchObject([{
      id: "dev-008",
      status: "unknown",
      location: null,
    }]);
  });


  it("distinguishes no matches from empty source", async () => {
    const data = await overview(
      "q=not-a-real-device"
    );


    expect(data.devices).toEqual([]);
    expect(data.summary.total).toBe(12);


    expect(data.pagination).toEqual({
      page: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 1,
    });
  });


  it("keeps an empty source valid", async () => {
    vi.stubEnv(
      "INVENTORY_MOCK_SCENARIO",
      "empty"
    );


    const data = await overview();


    expect(data.summary.total).toBe(0);
    expect(data.pagination.totalItems).toBe(0);
  });


  it("clamps an out-of-range page", async () => {
    const data = await overview("page=999");


    expect(data.pagination.page).toBe(2);
    expect(data.devices).toHaveLength(2);
  });


  it("supports ascending and descending order", async () => {
    vi.stubEnv("INVENTORY_PREVIEW_LIMIT", "50");


    const asc = await overview("sort=name-asc");
    const desc = await overview("sort=name-desc");


    expect(
      desc.devices.map(
        (device: { id: string }) => device.id
      )
    ).toEqual(
      asc.devices.map(
        (device: { id: string }) => device.id
      ).reverse()
    );
  });


  it.each([
    "location-asc",
    "location-desc",
  ])("keeps null locations last: %s", async sort => {
    vi.stubEnv("INVENTORY_PREVIEW_LIMIT", "50");


    const data = await overview(`sort=${sort}`);


    expect(data.devices.at(-1).location)
      .toBeNull();
  });


  it("rejects inconsistent provider pagination", () => {
    const data = inventoryFixture(10);


    data.pagination.pages = 999;


    expect(
      inventorySchema.safeParse(data).success
    ).toBe(false);
  });


  it("rejects the wrong provider page size", async () => {
    vi.spyOn(console, "error")
      .mockImplementation(() => {});


    mockServer.use(
      http.get(
        process.env.INVENTORY_URL!,
        () => HttpResponse.json(
          inventoryFixture(5)
        )
      )
    );


    expect(
      (await GET(request())).status
    ).toBe(502);
  });


  it("rejects a provider ignoring status", async () => {
    vi.spyOn(console, "error")
      .mockImplementation(() => {});


    mockServer.use(
      http.get(
        process.env.INVENTORY_URL!,
        () => HttpResponse.json(
          inventoryFixture(10)
        )
      )
    );


    expect(
      (await GET(
        request("status=online")
      )).status
    ).toBe(502);
  });
});