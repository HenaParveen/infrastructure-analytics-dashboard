import {
  INVENTORY_TEXT,
} from "@/constants/string";


import styles from "../dashboard.module.css";


export default function InventoryLoading() {
  return (
    <div>
      <p role="status">
        {INVENTORY_TEXT.loading}
      </p>


      <div
        className={styles.kpiGrid}
        aria-hidden="true"
      >
        {[0, 1, 2].map(index => (
          <div
            key={index}
            className={
              `${styles.kpi} ${styles.skeleton}`
            }
          />
        ))}
      </div>


      <div
        className={
          `${styles.card} ` +
          `${styles.skeleton} ` +
          styles.tablePlaceholder
        }
        aria-hidden="true"
      />
    </div>
  );
}