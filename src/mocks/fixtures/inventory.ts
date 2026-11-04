import type {
  InventoryPayload,
} from "@/app/api/devices/_schemas/devices.schema";


// Fictional fixtures, not client data.
export const DEMO_INVENTORY_USER =
  "demo-analyst-001";


export const inventoryDevices:
  InventoryPayload["rows"] = [
  { asset_id: "dev-001", host_name: "core-router-01", device_kind: "Router", site: "London", connection_state: "UP" },
  { asset_id: "dev-002", host_name: "branch-switch-01", device_kind: "Switch", site: "Pune", connection_state: "UP" },
  { asset_id: "dev-003", host_name: "gateway-01", device_kind: "Gateway", site: "Mumbai", connection_state: "UP" },
  { asset_id: "dev-004", host_name: "analytics-node-01", device_kind: "Server", site: "London", connection_state: "DOWN" },
  { asset_id: "dev-005", host_name: "database-node-01", device_kind: "Database", site: "Mumbai", connection_state: "UP" },
  { asset_id: "dev-006", host_name: "app-node-01", device_kind: "Server", site: "Pune", connection_state: "UP" },
  { asset_id: "dev-007", host_name: "backup-node-01", device_kind: "Server", site: "Mumbai", connection_state: "DOWN" },
  { asset_id: "dev-008", host_name: "edge-router-02", device_kind: "Router", site: null, connection_state: null },
  { asset_id: "dev-009", host_name: "auth-node-01", device_kind: "Server", site: "Delhi", connection_state: "UP" },
  { asset_id: "dev-010", host_name: "dist-switch-02", device_kind: "Switch", site: "Chennai", connection_state: "DOWN" },
  { asset_id: "dev-011", host_name: "storage-node-02", device_kind: "Storage", site: "Mumbai", connection_state: "UP" },
  { asset_id: "dev-012", host_name: "branch-router-03", device_kind: "Router", site: "Kolkata", connection_state: "DOWN" },
];


export function inventoryFixture(
  limit: number,
  empty = false
): InventoryPayload {
  const all = empty
    ? []
    : inventoryDevices;


  return {
    totals: {
      all: all.length,


      connected: all.filter(
        device =>
          device.connection_state === "UP"
      ).length,


      disconnected: all.filter(
        device =>
          device.connection_state === "DOWN"
      ).length,


      unreported: all.filter(
        device =>
          device.connection_state === null
      ).length,
    },


    rows: all.slice(0, limit),
  };
}