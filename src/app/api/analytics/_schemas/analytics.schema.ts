import { z } from "zod";
import type { DeviceSummary } from "../../devices/_contracts/devices.types";


export const utilizationSchema = z.object({
  cpu_pct: z.number().min(0).max(100),
  memory_pct: z.number().min(0).max(100),
  measured_at: z.iso.datetime(),
});


export const historySchema = z.object({
  points: z.array(z.object({
    date: z.iso.date(),
    requests: z.number()
      .int()
      .nonnegative()
      .max(Number.MAX_SAFE_INTEGER),
  })).max(31),
}).refine(
  ({ points }) => points.every(
    (point, index) =>
      index === 0 || point.date > points[index - 1].date
  ),
  { message: "HISTORY_DATES_MUST_BE_UNIQUE_AND_ASCENDING" }
);


export type AnalyticsSource<T> = {
  source: "mock" | "live";
} & (
  | { status: "ready"; data: T }
  | { status: "unavailable"; data: null }
);


export type AnalyticsOverview = {
  inventory: AnalyticsSource<DeviceSummary>;


  utilization: AnalyticsSource<{
    cpuPercent: number;
    memoryPercent: number;
    measuredAt: string;
  }>;


  history: AnalyticsSource<
    z.infer<typeof historySchema>["points"]
  >;
};