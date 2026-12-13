import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";


import {
  getSession,
} from "@/app/api/auth/_server/session";


import {
  getAuthConfig,
} from "@/app/api/_shared/env";


import { ANALYTICS_CHART_TEXT, AUTH_TEXT, EXPLORER_TEXT, INVENTORY_TEXT } from "@/constants/string";

import {
  deviceQueryParams,
  parseDeviceQuery,
} from "@/app/api/devices/_schemas/devices-query.schema";


import {
  DASHBOARD_PERMISSION,
  ROUTES,
} from "@/constants/routes";


import LogoutButton from "@/components/common/logout-button";
import InventoryPanel from "./_components/inventory-panel";
import InventoryLoading from "./_components/inventory-loading";
import styles from "./dashboard.module.css";


export const metadata: Metadata = {
  title: AUTH_TEXT.dashboard.title,
};


export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<
    Record<string, string | string[] | undefined>
  >;
}) {
  const session = await getSession();


  if (!session) {
    redirect(ROUTES.login);
  }


  const text = AUTH_TEXT.dashboard;


  const allowed = session.permissions.includes(
    DASHBOARD_PERMISSION
  );


  const parsed = parseDeviceQuery(await searchParams);


  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p>{AUTH_TEXT.app.name}</p>
          <h1>{text.title}</h1>
        </div>


        <LogoutButton />
      </header>


      <p>
        {text.signedInAs}{" "}
        <strong>{session.user.name}</strong>
      </p>

<p className={styles.subtitle}>{INVENTORY_TEXT.description}</p>
      {allowed && (
        <p><Link href={ROUTES.analytics} prefetch={false}>{ANALYTICS_CHART_TEXT.open}</Link></p>
      )}
      {!allowed ? <p role="alert">{text.denied}</p> : !parsed.success ? (
        <section className={styles.card}>
          <h2>{EXPLORER_TEXT.invalidTitle}</h2>


          <p role="alert">
            {EXPLORER_TEXT.invalidDescription}
          </p>


          <Link
            href={ROUTES.dashboard}
            prefetch={false}
          >
            {EXPLORER_TEXT.reset}
          </Link>
        </section>
      ) : (
        <Suspense
          key={deviceQueryParams(parsed.data).toString()}
          fallback={<InventoryLoading />}
        >
          <InventoryPanel query={parsed.data} />
        </Suspense>
      )}


      {getAuthConfig().mode === "mock" && (
        <p className={styles.source}>
          {text.mockNote}
        </p>
      )}
    </main>
  );
}