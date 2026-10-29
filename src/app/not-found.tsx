import Link from "next/link";


export default function NotFound() {
  return (
    <main style={{ padding: "48px 24px" }}>
      <h1>404 — Page not found</h1>


      <p>
        The page you requested could not be found.
      </p>


      <Link href="/login">
        Back to sign in
      </Link>
    </main>
  );
}