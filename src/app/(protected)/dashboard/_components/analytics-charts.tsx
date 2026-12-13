import type { AnalyticsOverview } from "@/app/api/analytics/_schemas/analytics.schema";
import { ANALYTICS_CHART_TEXT, ANALYTICS_TEXT as text } from "@/constants/string";
import styles from "../analytics/analytics.module.css";


type Inventory = NonNullable<AnalyticsOverview["inventory"]["data"]>;
type Utilization = NonNullable<AnalyticsOverview["utilization"]["data"]>;
type History = NonNullable<AnalyticsOverview["history"]["data"]>;


const pieCenter = 100;
const pieRadius = 96;
const statusFields = ["total", "online", "offline", "unknown"] as const;


function piePoint(fraction: number) {
  const angle = fraction * 2 * Math.PI - Math.PI / 2;
  return [
    pieCenter + pieRadius * Math.cos(angle),
    pieCenter + pieRadius * Math.sin(angle),
  ].join(" ");
}


function piePath(start: number, end: number) {
  const largeArc = end - start > 0.5 ? 1 : 0;
  return `M ${pieCenter} ${pieCenter} L ${piePoint(start)} A ${pieRadius} ${pieRadius} 0 ${largeArc} 1 ${piePoint(end)} Z`;
}


export function DeviceStatusChart({ summary }: { summary: Inventory }) {
  const { total, online, offline, unknown } = summary;
  const slices = [
    { status: "online", count: online, before: 0 },
    { status: "offline", count: offline, before: online },
    { status: "unknown", count: unknown, before: online + offline },
  ] as const;


  return (
    <>
      {total === 0 && <p>{ANALYTICS_CHART_TEXT.noDevices}</p>}
      <div className={styles.distribution}>
        {total > 0 && (
          <svg className={styles.pie} viewBox="0 0 200 200" aria-hidden="true" focusable="false" data-chart="pie">
            {slices.map(({ status, count, before }) => {
              if (count === 0) return null;
              if (count === total) {
                return <circle key={status} className={styles[status]} cx={pieCenter} cy={pieCenter} r={pieRadius} />;
              }
              return <path key={status} className={styles[status]} d={piePath(before / total, (before + count) / total)} />;
            })}
          </svg>
        )}
        <dl className={styles.counts}>
          {statusFields.map(field => (
            <div key={field}>
              <dt>
                {field !== "total" && <span className={`${styles.swatch} ${styles[field]}`} aria-hidden="true" />}
                {text.labels[field]}
              </dt>
              <dd>{summary[field].toLocaleString("en-GB")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}


export function UtilizationChart({ utilization }: { utilization: Utilization }) {
  const metrics = [
    { label: text.cpu, percent: utilization.cpuPercent, className: styles.cpu },
    { label: text.memory, percent: utilization.memoryPercent, className: styles.memory },
  ];


  return (
    <dl className={styles.bars} data-chart="bar">
      {metrics.map(({ label, percent, className }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd className={styles.barMeasure}>
            <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <rect width="100" height="8" className={styles.track} />
              <rect width={percent} height="8" className={className} />
            </svg>
            <span>{percent.toFixed(1)}%</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}


const plot = { width: 560, height: 160, left: 8, right: 552, top: 8, bottom: 152 };


export function RequestHistoryChart({ points }: { points: History }) {
  const first = points[0];
  if (!first) return null;


  const last = points[points.length - 1];
  const start = Date.parse(first.date);
  const duration = Date.parse(last.date) - start;
  const maxRequests = Math.max(1, ...points.map(point => point.requests));
  const coordinates = points.map(({ date, requests }) => ({
    date,
    x: duration === 0
      ? plot.width / 2
      : plot.left + ((Date.parse(date) - start) / duration) * (plot.right - plot.left),
    y: plot.bottom - (requests / maxRequests) * (plot.bottom - plot.top),
  }));


  return (
    <div className={styles.linePlot} aria-hidden="true" data-chart="line">
      <p className={styles.axisTitle}>{text.requests}</p>
      <div className={styles.yLabels}>
        <span>{maxRequests.toLocaleString("en-GB", { notation: "compact", maximumFractionDigits: 1 })}</span>
        <span>0</span>
      </div>
      <svg className={styles.line} viewBox={`0 0 ${plot.width} ${plot.height}`} preserveAspectRatio="none" focusable="false">
        {[plot.top, plot.bottom].map(y => (
          <line key={y} x1={plot.left} y1={y} x2={plot.right} y2={y} className={styles.gridLine} vectorEffect="non-scaling-stroke" />
        ))}
        {coordinates.length > 1 && (
          <polyline className={styles.trend} points={coordinates.map(({ x, y }) => `${x},${y}`).join(" ")} vectorEffect="non-scaling-stroke" />
        )}
        {coordinates.map(({ date, x, y }) => <circle key={date} cx={x} cy={y} r="4" className={styles.point} />)}
      </svg>
      <div className={styles.dates}>
        <time dateTime={first.date}>{first.date}</time>
        {first.date !== last.date && <time dateTime={last.date}>{last.date}</time>}
      </div>
    </div>
  );
}