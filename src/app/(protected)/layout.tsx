import type { ReactNode } from "react";


// Shared presentation only.
// Each protected data entry point checks authorization.
export default function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

