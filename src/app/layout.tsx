import type { Metadata } from "next";
import type { ReactNode } from "react";


import { AUTH_TEXT } from "@/constants/string";
import "./globals.css";


export const metadata: Metadata = {
  title: {
    default: AUTH_TEXT.app.name,
   template: "%s | " + AUTH_TEXT.app.name,
  },
  description: AUTH_TEXT.app.description,
};


export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}