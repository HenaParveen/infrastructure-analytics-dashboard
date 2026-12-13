import type {
  InventoryPayload,
} from "@/app/api/devices/_schemas/devices.schema";


import {
  mapInventoryDevice,
} from "@/app/api/devices/_schemas/devices.schema";


import {
  DEFAULT_DEVICE_QUERY,
  type DeviceQuery,
} from "@/app/api/devices/_contracts/devices.types";


export const DEMO_INVENTORY_USER = "demo-analyst-001";


// Fictional data, not client infrastructure.
export const inventoryDevices: InventoryPayload["rows"] = [
  {
    asset_id: "dev-001",
    host_name: "core-router-01",
    device_kind: "Router",
    site: "London",
    connection_state: "UP",
  },
  {
    asset_id: "dev-002",
    host_name: "branch-switch-01",
    device_kind: "Switch",
    site: "Pune",
    connection_state: "UP",
  },
  {
    asset_id: "dev-003",
    host_name: "gateway-01",
    device_kind: "Gateway",
    site: "Mumbai",
    connection_state: "UP",
  },
  {
    asset_id: "dev-004",
    host_name: "analytics-node-01",
    device_kind: "Server",
    site: "London",
    connection_state: "DOWN",
  },
  {
    asset_id: "dev-005",
    host_name: "database-node-01",
    device_kind: "Database",
    site: "Mumbai",
    connection_state: "UP",
  },
  {
    asset_id: "dev-006",
    host_name: "app-node-01",
    device_kind: "Server",
    site: "Pune",
    connection_state: "UP",
  },
  {
    asset_id: "dev-007",
    host_name: "backup-node-01",
    device_kind: "Server",
    site: "Mumbai",
    connection_state: "DOWN",
  },
  {
    asset_id: "dev-008",
    host_name: "edge-router-02",
    device_kind: "Router",
    site: null,
    connection_state: null,
  },
  {
    asset_id: "dev-009",
    host_name: "auth-node-01",
    device_kind: "Server",
    site: "Delhi",
    connection_state: "UP",
  },
  {
    asset_id: "dev-010",
    host_name: "dist-switch-02",
    device_kind: "Switch",
    site: "Chennai",
    connection_state: "DOWN",
  },
  {
    asset_id: "dev-011",
    host_name: "storage-node-02",
    device_kind: "Storage",
    site: "Mumbai",
    connection_state: "UP",
  },
  {
    asset_id: "dev-012",
    host_name: "branch-router-03",
    device_kind: "Router",
    site: "Kolkata",
    connection_state: "DOWN",
  },
];


const sorts = {
  "name-asc": ["name", 1],
  "name-desc": ["name", -1],
  "type-asc": ["type", 1],
  "type-desc": ["type", -1],
  "location-asc": ["location", 1],
  "location-desc": ["location", -1],
  "status-asc": ["status", 1],
  "status-desc": ["status", -1],
} as const;


const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});


export function inventoryFixture(
  limit: number,
  empty = false,
  query: DeviceQuery = DEFAULT_DEVICE_QUERY
): InventoryPayload {
  const all = empty ? [] : inventoryDevices;


  const search = query.q.toLowerCase();
  const [field, direction] = sorts[query.sort];


  const matching = all
    .map(row => ({
      row,
      device: mapInventoryDevice(row),
    }))
    .filter(({ device }) =>
      (query.status === "all" || device.status === query.status) &&
      [
        device.id,
        device.name,
        device.type,
        device.location ?? "",
      ].some(value => value.toLowerCase().includes(search))
    )
    .sort((a, b) => {
      const left = a.device[field];
      const right = b.device[field];


      // Missing locations stay last in both directions.
      if (left === null || right === null) {
        return left === right
          ? collator.compare(a.device.id, b.device.id)
          : left === null
            ? 1
            : -1;
      }


      return (
        collator.compare(left, right) * direction ||
        collator.compare(a.device.id, b.device.id)
      );
    });


  const pages = Math.max(
    1,
    Math.ceil(matching.length / limit)
  );


  const page = Math.min(query.page, pages);
  const start = (page - 1) * limit;


  return {
    totals: {
      all: all.length,
      connected: all.filter(
        device => device.connection_state === "UP"
      ).length,
      disconnected: all.filter(
        device => device.connection_state === "DOWN"
      ).length,
      unreported: all.filter(
        device => device.connection_state === null
      ).length,
    },


    rows: matching
      .slice(start, start + limit)
      .map(item => item.row),


    pagination: {
      page,
      limit,
      total: matching.length,
      pages,
    },
  };
}