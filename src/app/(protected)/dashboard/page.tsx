import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";


import {
  getSession,
} from "@/app/api/auth/_server/session";


import {
  getAuthConfig,
} from "@/app/api/_shared/env";


import {
  AUTH_TEXT,
  INVENTORY_TEXT,
} from "@/constants/string";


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


export default async function DashboardPage() {
  const session = await getSession();


  if (!session) {
    redirect(ROUTES.login);
  }


  const text = AUTH_TEXT.dashboard;


  const allowed =
    session.permissions.includes(
      DASHBOARD_PERMISSION
    );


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


      <p className={styles.subtitle}>
        {INVENTORY_TEXT.description}
      </p>


      {allowed ? (
        <Suspense
          fallback={<InventoryLoading />}
        >
          <InventoryPanel />
        </Suspense>
      ) : (
        <p role="alert">
          {text.denied}
        </p>
      )}


      {getAuthConfig().mode === "mock" && (
        <p className={styles.source}>
          {text.mockNote}
        </p>
      )}
    </main>
  );
}