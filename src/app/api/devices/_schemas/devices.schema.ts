import { z } from "zod";


import {
  MAX_DEVICE_PREVIEW,
  type Device,
  type DevicesOverview,
} from "../_contracts/devices.types";


const count = z.number()
  .int()
  .nonnegative()
  .max(Number.MAX_SAFE_INTEGER);


export const inventorySchema = z.object({
  totals: z.object({
    all: count,
    connected: count,
    disconnected: count,
    unreported: count,
  }),


  rows: z.array(z.object({
    asset_id: z.string().trim().min(1).max(100),
    host_name: z.string().trim().min(1).max(150),
    device_kind: z.string().trim().min(1).max(80),
    site: z.string().trim().min(1).max(100).nullable(),
    connection_state: z.enum(["UP", "DOWN"]).nullable(),
  })).max(MAX_DEVICE_PREVIEW),


  pagination: z.object({
    page: count.min(1),
    limit: count.min(1).max(MAX_DEVICE_PREVIEW),
    total: count,
    pages: count.min(1),
  }),
}).superRefine(({ totals, rows, pagination }, context) => {
  if (
    totals.all !==
    totals.connected + totals.disconnected + totals.unreported
  ) {
    context.addIssue({
      code: "custom",
      message: "INCONSISTENT_TOTALS",
    });
  }


  if (
    pagination.total > totals.all ||
    pagination.pages !== Math.max(
      1,
      Math.ceil(pagination.total / pagination.limit)
    ) ||
    pagination.page > pagination.pages
  ) {
    context.addIssue({
      code: "custom",
      message: "INVALID_PAGINATION",
    });
  }


  const remaining =
    pagination.total - (pagination.page - 1) * pagination.limit;


  if (
    rows.length !== Math.min(
      pagination.limit,
      Math.max(0, remaining)
    ) ||
    new Set(rows.map(row => row.asset_id)).size !== rows.length
  ) {
    context.addIssue({
      code: "custom",
      message: "INVALID_DEVICE_ROWS",
    });
  }


  const preview = {
    connected: 0,
    disconnected: 0,
    unreported: 0,
  };


  for (const row of rows) {
    if (row.connection_state === "UP") {
      preview.connected++;
    } else if (row.connection_state === "DOWN") {
      preview.disconnected++;
    } else {
      preview.unreported++;
    }
  }


  if (
    preview.connected > totals.connected ||
    preview.disconnected > totals.disconnected ||
    preview.unreported > totals.unreported
  ) {
    context.addIssue({
      code: "custom",
      message: "PREVIEW_EXCEEDS_TOTALS",
    });
  }
});


export type InventoryPayload = z.infer<typeof inventorySchema>;


export function mapInventoryDevice(
  row: InventoryPayload["rows"][number]
): Device {
  return {
    id: row.asset_id,
    name: row.host_name,
    type: row.device_kind,
    location: row.site,
    status:
      row.connection_state === "UP"
        ? "online"
        : row.connection_state === "DOWN"
          ? "offline"
          : "unknown",
  };
}


export function mapInventory(
  data: InventoryPayload
): Omit<DevicesOverview, "source"> {
  return {
    summary: {
      total: data.totals.all,
      online: data.totals.connected,
      offline: data.totals.disconnected,
      unknown: data.totals.unreported,
    },


    devices: data.rows.map(mapInventoryDevice),


    pagination: {
      page: data.pagination.page,
      pageSize: data.pagination.limit,
      totalItems: data.pagination.total,
      totalPages: data.pagination.pages,
    },
  };
}