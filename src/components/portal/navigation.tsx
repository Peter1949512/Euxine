"use client";

import { ChartNoAxesCombined, Newspaper, Orbit, Sigma } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Equity Dashboard", icon: ChartNoAxesCombined },
  { href: "/intelligence", label: "Contract & Launch", icon: Orbit },
  { href: "/briefing", label: "Daily Briefing", icon: Newspaper },
  { href: "/quant", label: "Quant & Careers", icon: Sigma },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="portal-nav" aria-label="Workspace">
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === href : pathname.startsWith(href);

        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}>
            <Icon aria-hidden="true" size={18} strokeWidth={1.7} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
