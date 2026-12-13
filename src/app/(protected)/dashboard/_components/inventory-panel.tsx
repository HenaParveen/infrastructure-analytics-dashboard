import { redirect } from "next/navigation";
import Link from "next/link";


import { ApiError } from "@/app/api/_shared/http";


import {
  getDevicesOverview,
} from "@/app/api/devices/_server/devices.service";


import type {
  DeviceQuery,
  DevicesOverview,
  DeviceStatus,
} from "@/app/api/devices/_contracts/devices.types";


import {
  deviceQueryParams,
} from "@/app/api/devices/_schemas/devices-query.schema";


import StatusBadge, {
  type BadgeTone,
} from "@/components/common/status-badge";


import RefreshButton from "@/components/common/refresh-button";


import {
  AUTH_TEXT,
  EXPLORER_TEXT as explorer,
  INVENTORY_TEXT as text,
} from "@/constants/string";


import { ROUTES } from "@/constants/routes";
import styles from "../dashboard.module.css";
import DeviceFilters from "./device-filters";


const tones: Record<DeviceStatus, BadgeTone> = {
  online: "success",
  offline: "danger",
  unknown: "neutral",
};


export default async function InventoryPanel({
  query,
}: {
  query: DeviceQuery;
}) {
  let data: DevicesOverview;


  try {
    data = await getDevicesOverview(query);
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }


    if (error.status === 401) {
      redirect(ROUTES.login);
    }


    if (error.status === 403) {
      return (
        <p role="alert">
          {AUTH_TEXT.dashboard.denied}
        </p>
      );
    }


    console.error(JSON.stringify({
      event: "inventory_render_failed",
      status: error.status,
      code: error.code,
    }));


    return (
      <section
        className={styles.card}
        aria-labelledby="inventory-error-title"
      >
        <h2 id="inventory-error-title">
          {text.errorTitle}
        </h2>


        <p role="alert">
          {text.errorDescription}
        </p>


        <RefreshButton label={text.retry} />


        <p>
          <Link
            href={ROUTES.dashboard}
            prefetch={false}
          >
            {explorer.reset}
          </Link>
        </p>
      </section>
    );
  }


  const pageHref = (page: number) => {
    const search = deviceQueryParams({
      ...query,
      page,
    }).toString();


    return search
      ? `${ROUTES.dashboard}?${search}`
      : ROUTES.dashboard;
  };


  const {
    page,
    pageSize,
    totalItems,
    totalPages,
  } = data.pagination;


  if (page !== query.page) {
    redirect(pageHref(page));
  }


  const first = totalItems === 0
    ? 0
    : (page - 1) * pageSize + 1;


  const last = totalItems === 0
    ? 0
    : first + data.devices.length - 1;


  const [sortField, sortOrder] = query.sort.split("-");
  const columns = ["name", "type", "location", "status"] as const;


  const cards = [
    {
      label: text.cards.total,
      value: data.summary.total,
    },
    {
      label: text.cards.online,
      value: data.summary.online,
    },
    {
      label: text.cards.offline,
      value: data.summary.offline,
    },
  ];


  return (
    <>
      <dl
        className={styles.kpiGrid}
        aria-label={text.summaryLabel}
      >
        {cards.map(card => (
          <div className={styles.kpi} key={card.label}>
            <dt>{card.label}</dt>
            <dd>{card.value.toLocaleString("en-GB")}</dd>
          </div>
        ))}
      </dl>


      <section
        className={styles.card}
        aria-labelledby="devices-title"
      >
        <div className={styles.tableHeader}>
          <div>
            <h2 id="devices-title">
              {text.tableTitle}
            </h2>


            <p role="status">
              {explorer.results(first, last, totalItems)}
            </p>
          </div>


          <RefreshButton label={text.refresh} />
        </div>


        <p>{explorer.summaryNote}</p>


        <DeviceFilters query={query} />


        {data.summary.unknown > 0 && (
          <p className={styles.notice}>
            {text.unknownCount(data.summary.unknown)}
          </p>
        )}


        {data.devices.length === 0 ? (
          <div className={styles.empty}>
            <h3>
              {data.summary.total === 0
                ? text.emptyTitle
                : explorer.noMatches}
            </h3>


            <p>
              {data.summary.total === 0
                ? text.emptyDescription
                : explorer.noMatchesDescription}
            </p>
          </div>
        ) : (
          <div
            className={styles.tableScroll}
            role="region"
            aria-label={text.tableRegion}
            tabIndex={0}
          >
            <table className={styles.table}>
              <caption className={styles.srOnly}>
                {explorer.tableCaption}
              </caption>


              <thead>
                <tr>
                  {columns.map(column => (
                    <th
                      key={column}
                      scope="col"
                      aria-sort={
                        sortField === column
                          ? sortOrder === "asc"
                            ? "ascending"
                            : "descending"
                          : undefined
                      }
                    >
                      {text.columns[column]}
                    </th>
                  ))}
                </tr>
              </thead>


              <tbody>
                {data.devices.map(device => (
                  <tr key={device.id}>
                    <th scope="row">
                      {device.name}
                    </th>


                    <td>{device.type}</td>


                    <td>
                      {device.location ?? text.unavailable}
                    </td>


                    <td>
                      <StatusBadge
                        tone={tones[device.status]}
                        label={text.statuses[device.status]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}


        {totalPages > 1 && (
          <nav
            className={styles.pagination}
            aria-label={explorer.pagination}
          >
            {page > 1 ? (
              <Link
                href={pageHref(page - 1)}
                prefetch={false}
                scroll={false}
              >
                {explorer.previous}
              </Link>
            ) : (
              <span aria-disabled="true">
                {explorer.previous}
              </span>
            )}


            <p>{explorer.page(page, totalPages)}</p>


            {page < totalPages ? (
              <Link
                href={pageHref(page + 1)}
                prefetch={false}
                scroll={false}
              >
                {explorer.next}
              </Link>
            ) : (
              <span aria-disabled="true">
                {explorer.next}
              </span>
            )}
          </nav>
        )}


        <p className={styles.source}>
          {text.sources[data.source]}
        </p>
      </section>
    </>
  );
}