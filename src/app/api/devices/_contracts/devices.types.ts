export const MAX_DEVICE_PREVIEW = 50;


export const DEVICE_FILTERS = [
  "all",
  "online",
  "offline",
  "unknown",
] as const;


export const DEVICE_SORTS = [
  "name-asc",
  "name-desc",
  "type-asc",
  "type-desc",
  "location-asc",
  "location-desc",
  "status-asc",
  "status-desc",
] as const;


export type DeviceQuery = {
  q: string;
  status: typeof DEVICE_FILTERS[number];
  sort: typeof DEVICE_SORTS[number];
  page: number;
};


export const DEFAULT_DEVICE_QUERY: DeviceQuery = {
  q: "",
  status: "all",
  sort: "name-asc",
  page: 1,
};


export type DeviceStatus = "online" | "offline" | "unknown";


export type Device = {
  id: string;
  name: string;
  type: string;
  location: string | null;
  status: DeviceStatus;
};


export type DeviceSummary = {
  total: number;
  online: number;
  offline: number;
  unknown: number;
};


export type DevicesOverview = {
  summary: DeviceSummary;
  devices: Device[];


  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };


  source: "mock" | "live";
};