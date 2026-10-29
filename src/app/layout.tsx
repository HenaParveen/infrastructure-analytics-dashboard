import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";   


export const metadata: Metadata = {
  title: {
    default: "Infrastructure Analytics",
    template: "%s | Infrastructure Analytics",
  },
  description:
    "Infrastructure monitoring and analytics workspace.",
};


type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({
  children,
}: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}