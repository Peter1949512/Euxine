"use client";

import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import styles from "./orbit-home.module.css";

const destinations = [
  {
    id: "careers", name: "Careers", href: "/careers",
    description: "Browse engineering openings by employer, discipline, and location.",
  },
  {
    id: "interview", name: "Interview Prep", href: "/careers#interview-prep",
    description: "Work through the technical decisions that come up in aerospace interviews.",
  },
  {
    id: "tools", name: "Engineering Tools", href: "/tools",
    description: "Explore the atmosphere, thermal paths, and circular orbits with interactive calculations.",
  },
] as const;

type Destination = (typeof destinations)[number];

export function OrbitHome() {
  const stage = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState<Destination | null>(null);
  const [focused, setFocused] = useState<Destination | null>(null);
  const [paused, setPaused] = useState(false);
  const active = focused ?? hovered ?? destinations[0];

  function moveScene(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || paused) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--scene-x", `${(event.clientX - left - width / 2) * .018}px`);
    event.currentTarget.style.setProperty("--scene-y", `${(event.clientY - top - height / 2) * .018}px`);
  }

  function resetScene() {
    stage.current?.style.removeProperty("--scene-x");
    stage.current?.style.removeProperty("--scene-y");
  }

  return (
    <section
      className={styles.stage}
      data-flightline-home
      data-paused={paused}
      aria-labelledby="flightline-home-title"
      ref={stage}
      onPointerMove={moveScene}
      onPointerLeave={resetScene}
    >
      <div className={styles.scenery} aria-hidden="true" />
      <div className={styles.composition}>
        <div className={styles.intro}>
          <h1 id="flightline-home-title">Aerospace,<br />in practice.</h1>
          <p>Find engineering jobs, prepare for technical interviews, and work through aerospace calculations.</p>
          <Link className={styles.primary} href="/careers#find-jobs">
            Find engineering jobs <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <div className={styles.explore}>
          <nav className={styles.map} aria-label="Explore Flightline" data-active={active.id}>
            <div className={styles.tracks} aria-hidden="true">
              {destinations.map(({ id }) => (
                <div key={id} className={styles.track} data-destination={id}>
                  <i data-orbit-tracer />
                </div>
              ))}
            </div>
            <ul className={styles.destinations}>
              {destinations.map((destination) => (
                <li key={destination.id} data-destination={destination.id} data-active={active.id === destination.id}>
                  <Link
                    className={styles.destination}
                    href={destination.href}
                    aria-describedby={`orbit-${destination.id}-description`}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "touch") setHovered(destination);
                    }}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={() => setFocused(destination)}
                    onBlur={() => setFocused(null)}
                  >
                    <span className={styles.dot} aria-hidden="true" />
                    <span>{destination.name}</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                  <span id={`orbit-${destination.id}-description`} hidden>{destination.description}</span>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.exploreFooter}>
            <div className={styles.detail} data-orbit-detail={active.id}>
              <h2>{active.name}</h2>
              <p>{active.description}</p>
            </div>
            <button className={styles.motion} type="button" onClick={() => {
              resetScene();
              setPaused(!paused);
            }}>
              {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
              {paused ? "Resume motion" : "Pause motion"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
