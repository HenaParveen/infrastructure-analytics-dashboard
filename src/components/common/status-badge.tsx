import styles from "./status-badge.module.css";


export type BadgeTone =
  | "success"
  | "danger"
  | "neutral";


export default function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone: BadgeTone;
}) {
  return (
    <span
      className={
        `${styles.badge} ${styles[tone]}`
      }
    >
      {label}
    </span>
  );
}