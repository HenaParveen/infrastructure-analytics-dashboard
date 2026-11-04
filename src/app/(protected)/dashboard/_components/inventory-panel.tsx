import { redirect } from "next/navigation";


import {
  ApiError,
} from "@/app/api/_shared/http";


import {
  getDevicesOverview,
} from "@/app/api/devices/_server/devices.service";


import type {
  DevicesOverview,
  DeviceStatus,
} from "@/app/api/devices/_contracts/devices.types";


import StatusBadge, {
  type BadgeTone,
} from "@/components/common/status-badge";


import RefreshButton from "@/components/common/refresh-button";


import {
  AUTH_TEXT,
  INVENTORY_TEXT as text,
} from "@/constants/string";


import { ROUTES } from "@/constants/routes";
import styles from "../dashboard.module.css";


const tones: Record<
  DeviceStatus,
  BadgeTone
> = {
  online: "success",
  offline: "danger",
  unknown: "neutral",
};


export default async function InventoryPanel() {
  let data: DevicesOverview;


  try {
    data = await getDevicesOverview();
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
      </section>
    );
  }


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
          <div
            className={styles.kpi}
            key={card.label}
          >
            <dt>{card.label}</dt>


            <dd>
              {card.value.toLocaleString("en-GB")}
            </dd>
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


            <p>
              {text.preview(
                data.devices.length,
                data.summary.total
              )}
            </p>
          </div>


          <RefreshButton label={text.refresh} />
        </div>


        {data.summary.unknown > 0 && (
          <p className={styles.notice}>
            {text.unknownCount(
              data.summary.unknown
            )}
          </p>
        )}


        {data.devices.length === 0 ? (
          <div className={styles.empty}>
            <h3>{text.emptyTitle}</h3>
            <p>{text.emptyDescription}</p>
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
                {text.tableCaption}
              </caption>


              <thead>
                <tr>
                  <th scope="col">
                    {text.columns.name}
                  </th>
                  <th scope="col">
                    {text.columns.type}
                  </th>
                  <th scope="col">
                    {text.columns.location}
                  </th>
                  <th scope="col">
                    {text.columns.status}
                  </th>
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
                      {device.location ??
                        text.unavailable}
                    </td>


                    <td>
                      <StatusBadge
                        tone={tones[device.status]}
                        label={
                          text.statuses[device.status]
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}


        <p className={styles.source}>
          {text.sources[data.source]}
        </p>
      </section>
    </>
  );
}