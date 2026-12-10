import type { Metadata } from "next";
import Link from "next/link";
import { Navigation } from "@/components/portal/navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Flightline Intelligence", template: "%s | Flightline Intelligence" },
  description: "Market intelligence for aerospace, defense, and commercial space.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <div className="portal-shell">
          <aside className="portal-sidebar">
            <Link className="brand" href="/" aria-label="Flightline Intelligence home">
              <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
              <span><strong>Flightline</strong><small>Intelligence</small></span>
            </Link>
            <Navigation />
          </aside>
          <div className="portal-workspace">
            <div className="portal-masthead">
              <span>Aerospace <i /> Defense <i /> Space</span>
              <span className="masthead-region">U.S. market workspace</span>
            </div>
            <main className="portal-main" id="main-content" tabIndex={-1}>{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
