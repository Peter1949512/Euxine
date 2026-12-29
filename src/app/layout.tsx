import type { Metadata } from "next";
import Link from "next/link";
import { Orbit } from "lucide-react";
import { Analytics } from "@vercel/analytics/next";
import { Navigation } from "@/components/portal/navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Flightline | Aerospace Engineering", template: "%s | Flightline" },
  description: "Engineering jobs, technical interview practice, and interactive aerospace tools.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <div className="portal-shell">
          <header className="site-header">
            <div className="site-header-inner">
              <Link className="brand" href="/" aria-label="Flightline home">
                <Orbit aria-hidden="true" size={24} strokeWidth={1.35} />
                <span>Flightline</span>
              </Link>
              <Navigation />
            </div>
          </header>
          <main className="portal-main" id="main-content" tabIndex={-1}>{children}</main>
          <footer className="site-footer">
            <span>Industry data</span>
            <nav aria-label="Industry data">
              <Link href="/stocks">Stocks</Link>
              <Link href="/intelligence">Contracts &amp; launches</Link>
              <Link href="/briefing">Briefings</Link>
              <Link href="/quant">Program finance tools</Link>
            </nav>
          </footer>
        </div>
        <Analytics />
      </body>
    </html>
  );
}
