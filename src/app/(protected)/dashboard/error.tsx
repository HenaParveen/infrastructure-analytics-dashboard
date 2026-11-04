"use client";


import Button from "@/components/common/button";
import { AUTH_TEXT } from "@/constants/string";


import styles from "./dashboard.module.css";


export default function DashboardError({
  reset,
}: {
  reset: () => void;
}) {
  return (
    <section className={styles.page}>
      <h1>
        {AUTH_TEXT.dashboard.title}
      </h1>


      <p role="alert">
        {AUTH_TEXT.dashboard.loadError}
      </p>


      <Button onClick={reset}>
        {AUTH_TEXT.dashboard.retry}
      </Button>
    </section>
  );
}