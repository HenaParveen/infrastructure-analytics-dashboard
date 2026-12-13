import Form from "next/form";
import Link from "next/link";


import Input from "@/components/common/input";
import SubmitButton from "@/components/common/submit-button";


import {
  DEVICE_FILTERS,
  DEVICE_SORTS,
  type DeviceQuery,
} from "@/app/api/devices/_contracts/devices.types";


import {
  deviceQueryParams,
} from "@/app/api/devices/_schemas/devices-query.schema";


import {
  EXPLORER_TEXT as text,
  INVENTORY_TEXT,
} from "@/constants/string";


import { ROUTES } from "@/constants/routes";
import styles from "../dashboard.module.css";


export default function DeviceFilters({
  query,
}: {
  query: DeviceQuery;
}) {
  return (
    <Form
      action={ROUTES.dashboard}
      scroll={false}
      prefetch={false}
    >
      <fieldset
        key={deviceQueryParams(query).toString()}
        className={styles.filterFields}
      >
        <legend className={styles.srOnly}>
          {text.legend}
        </legend>


        <input type="hidden" name="page" value="1" />


        <Input
          id="device-search"
          label={text.search}
          type="search"
          name="q"
          defaultValue={query.q}
          maxLength={80}
          placeholder={text.searchPlaceholder}
          aria-describedby="device-search-hint"
        />


        <div className={styles.selectField}>
          <label htmlFor="device-status">
            {text.status}
          </label>


          <select
            id="device-status"
            name="status"
            defaultValue={query.status}
          >
            {DEVICE_FILTERS.map(status => (
              <option key={status} value={status}>
                {status === "all"
                  ? text.allStatuses
                  : INVENTORY_TEXT.statuses[status]}
              </option>
            ))}
          </select>
        </div>


        <div className={styles.selectField}>
          <label htmlFor="device-sort">
            {text.sort}
          </label>


          <select
            id="device-sort"
            name="sort"
            defaultValue={query.sort}
          >
            {DEVICE_SORTS.map(sort => (
              <option key={sort} value={sort}>
                {text.sorts[sort]}
              </option>
            ))}
          </select>
        </div>


        <div className={styles.filterActions}>
          <SubmitButton label={text.apply} />


          <Link
            href={ROUTES.dashboard}
            prefetch={false}
            scroll={false}
          >
            {text.reset}
          </Link>
        </div>
      </fieldset>


      <p
        id="device-search-hint"
        className={styles.source}
      >
        {text.searchHint}
      </p>
    </Form>
  );
}