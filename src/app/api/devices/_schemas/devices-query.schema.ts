import { z } from "zod";


import {
  DEFAULT_DEVICE_QUERY,
  DEVICE_FILTERS,
  DEVICE_SORTS,
  type DeviceQuery,
} from "../_contracts/devices.types";


const querySchema = z.object({
  q: z.string()
    .trim()
    .max(80)
    .default(DEFAULT_DEVICE_QUERY.q),


  status: z.enum(DEVICE_FILTERS)
    .default(DEFAULT_DEVICE_QUERY.status),


  sort: z.enum(DEVICE_SORTS)
    .default(DEFAULT_DEVICE_QUERY.sort),


  page: z.coerce.number()
    .int()
    .min(1)
    .max(Number.MAX_SAFE_INTEGER)
    .default(DEFAULT_DEVICE_QUERY.page),
});


export function parseDeviceQuery(
  input: URLSearchParams | Record<string, unknown>
) {
  const values = input instanceof URLSearchParams
    ? Object.fromEntries(
        ["q", "status", "sort", "page"].map(key => {
          const entries = input.getAll(key);


          return [
            key,
            entries.length > 1 ? entries : entries[0],
          ];
        })
      )
    : input;


  return querySchema.safeParse(values);
}


export function deviceQueryParams(query: DeviceQuery) {
  const params = new URLSearchParams();


  if (query.q) {
    params.set("q", query.q);
  }


  if (query.status !== "all") {
    params.set("status", query.status);
  }


  if (query.sort !== "name-asc") {
    params.set("sort", query.sort);
  }


  if (query.page !== 1) {
    params.set("page", String(query.page));
  }


  return params;
}