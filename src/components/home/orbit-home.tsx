"use client";

import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import styles from "./orbit-home.module.css";

const sections = [
  {
    id: "careers", name: "Careers", href: "/careers",
    description: "Find aerospace roles, research career paths, and prepare for interviews.",
  },
  {
    id: "stocks", name: "Stocks", href: "/stocks",
    description: "Track defense primes and space equities, compare returns, and scan valuation multiples.",
  },
  {
    id: "intelligence", name: "Contracts & Launches", href: "/intelligence",
    description: "Review NASA and DoD awards alongside the upcoming orbital launch manifest.",
  },
  {
    id: "briefing", name: "Briefings", href: "/briefing",
    description: "Read source-linked market notes, earnings takeaways, and deal coverage.",
  },
  {
    id: "quant", name: "Quant", href: "/quant",
    description: "Estimate program value and calculate annual revenue coverage from backlog.",
  },
] as const;

type SectionId = typeof sections[number]["id"];

export function OrbitHome() {
  const [hovered, setHovered] = useState<SectionId | null>(null);
  const [focused, setFocused] = useState<SectionId | null>(null);
  const [paused, setPaused] = useState(false);
  const active = sections.find(({ id }) => id === (focused ?? hovered)) ?? sections[0];

  return (
    <section className={styles.home} aria-labelledby="flightline-home-title">
      <div className={styles.stage} data-paused={paused}>
        <div className={styles.intro}>
          <h1 id="flightline-home-title">Flightline <span>Intelligence</span></h1>
          <p>Market intelligence and career research for aerospace, defense, and commercial space.</p>
          <Link className={styles.primary} href="/careers">
            Explore Careers <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <nav className={styles.map} aria-label="Explore Flightline" data-active={active.id}>
          <div className={styles.orbits} aria-hidden="true">
            <span className={styles.orbit}><i data-orbit-tracer /></span>
            <span className={styles.orbit}><i /></span>
            <span className={styles.orbit}><i /></span>
          </div>
          <ul className={styles.planets}>
            {sections.map((section) => (
              <li key={section.id} className={styles.planet} data-section={section.id} data-active={section.id === active.id}>
                <Link href={section.href} className={styles.planetLink} aria-describedby={`orbit-${section.id}-detail`}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== "touch") setHovered(section.id);
                  }}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setFocused(section.id)}
                  onBlur={() => setFocused(null)}>
                  <span className={styles.planetVisual} aria-hidden="true">
                    <span className={styles.globe} />
                    {section.id === "careers" && <span className={styles.rings} />}
                  </span>
                  <span className={styles.planetName}>
                    <span>{section.name}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </span>
                </Link>
                <span id={`orbit-${section.id}-detail`} hidden>{section.description}</span>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.detail} data-orbit-detail={active.id}>
          <div className={styles.signal} aria-hidden="true" />
          <div>
            <h2>{active.name}</h2>
            <p>{active.description}</p>
          </div>
        </div>

        <button className={styles.motion} type="button" onClick={() => setPaused((value) => !value)}>
          {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
          {paused ? "Resume motion" : "Pause motion"}
        </button>
      </div>

      <nav className={styles.directory} aria-label="Flightline directory">
        <ul>
          {sections.map(({ id, name, href }) => (
            <li key={id} data-section={id}>
              <Link href={href}>
                <span className={styles.directoryName}>{name}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
