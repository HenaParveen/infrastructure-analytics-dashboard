export const MAX_DEVICE_PREVIEW = 50;


export type DeviceStatus =
  | "online"
  | "offline"
  | "unknown";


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
  source: "mock" | "live";
};