"use client";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <p>Something went wrong in the dashboard.</p>
      <button type="button" onClick={() => reset()}>
        Try again
      </button>
      {error?.message ? <p>{error.message}</p> : null}
    </div>
  );
}
