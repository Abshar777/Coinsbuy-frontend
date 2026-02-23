import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CoinsBuy Sandbox Tester",
  description: "Test CoinsBuy deposit flow from Next.js",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
