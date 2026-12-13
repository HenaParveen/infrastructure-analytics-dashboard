import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/app/api/auth/_server/session";
import { ApiError } from "@/app/api/_shared/http";
import { getAnalyticsOverview } from "@/app/api/analytics/_server/analytics.service";
import type { AnalyticsOverview } from "@/app/api/analytics/_schemas/analytics.schema";
import { ANALYTICS_CHART_TEXT, ANALYTICS_TEXT as text, AUTH_TEXT } from "@/constants/string";
import { DASHBOARD_PERMISSION, ROUTES } from "@/constants/routes";
import LogoutButton from "@/components/common/logout-button";
import RefreshButton from "@/components/common/refresh-button";
import { DeviceStatusChart, RequestHistoryChart, UtilizationChart } from "../_components/analytics-charts";
import styles from "../dashboard.module.css";
import chartStyles from "./analytics.module.css";


export const metadata: Metadata = { title: text.title };


async function AnalyticsContent() {
  let data: AnalyticsOverview;
  try {
    data = await getAnalyticsOverview();
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 401) redirect(ROUTES.login);
    if (error.status === 403) return <p role="alert">{AUTH_TEXT.dashboard.denied}</p>;
    return <p role="alert">{text.error}</p>;
  }


  const { inventory, utilization, history } = data;
  const hasPartialData = Object.values(data).some(source => source.status === "unavailable");


  return (
    <>
      {hasPartialData && <p className={styles.notice} role="alert">{text.partial}</p>}


      <div className={chartStyles.cards}>
        <section className={styles.card} aria-labelledby="analytics-inventory">
          <h2 id="analytics-inventory">{text.inventory}</h2>
          <p className={styles.source}>{text.sources[inventory.source]}</p>
          {inventory.data === null
            ? <p role="alert">{text.unavailable}</p>
            : <DeviceStatusChart summary={inventory.data} />}
        </section>


        <section className={styles.card} aria-labelledby="analytics-utilization">
          <h2 id="analytics-utilization">{text.utilization}</h2>
          <p className={styles.source}>{text.sources[utilization.source]}</p>
          {utilization.data === null ? <p role="alert">{text.unavailable}</p> : (
            <>
              <UtilizationChart utilization={utilization.data} />
              <p>
                {text.measuredAt}: <time dateTime={utilization.data.measuredAt}>{utilization.data.measuredAt}</time>
              </p>
            </>
          )}
        </section>


        <section className={`${styles.card} ${chartStyles.history}`} aria-labelledby="analytics-history">
          <h2 id="analytics-history">{text.history}</h2>
          <p className={styles.source}>{text.sources[history.source]}</p>
          {history.data === null ? <p role="alert">{text.unavailable}</p> : history.data.length === 0 ? <p>{text.empty}</p> : (
            <>
              <RequestHistoryChart points={history.data} />
              <p className={styles.subtitle}>{ANALYTICS_CHART_TEXT.historyNote}</p>
              <div className={`${styles.tableScroll} ${chartStyles.historyTable}`} role="region" aria-label={text.tableRegion} tabIndex={0}>
                <table className={styles.table}>
                  <caption className={styles.srOnly}>{text.tableCaption}</caption>
                  <thead><tr><th scope="col">{text.date}</th><th scope="col">{text.requests}</th></tr></thead>
                  <tbody>
                    {history.data.map(point => (
                      <tr key={point.date}>
                        <th scope="row"><time dateTime={point.date}>{point.date}</time></th>
                        <td>{point.requests.toLocaleString("en-GB")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}


export default async function AnalyticsPage() {
  const session = await getSession();
  if (!session) redirect(ROUTES.login);
  const allowed = session.permissions.includes(DASHBOARD_PERMISSION);
  return (
    <main className={styles.page}>
      <header className={styles.header}><h1>{text.title}</h1><LogoutButton /></header>
      <p>{text.description}</p>
      <div className={chartStyles.actions}>
        <Link href={ROUTES.dashboard} prefetch={false}>{text.back}</Link>
        <RefreshButton label={text.refresh} />
      </div>
      {allowed ? <Suspense fallback={<p role="status">{text.loading}</p>}><AnalyticsContent /></Suspense>
        : <p role="alert">{AUTH_TEXT.dashboard.denied}</p>}
    </main>
  );
}