"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/careers", label: "Careers" },
  { href: "/careers#interview-prep", label: "Interview Prep" },
  { href: "/tools", label: "Tools" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="portal-nav" aria-label="Primary">
      {links.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
