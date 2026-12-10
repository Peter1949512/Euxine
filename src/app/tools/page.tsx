import type { Metadata } from "next";
import { AtmosphereCalculator, OrbitCalculator, ThermalCalculator } from "@/components/tools/calculators";
import styles from "@/components/tools/tools.module.css";

export const metadata: Metadata = {
  title: "Engineering Tools",
  description: "Calculate standard-atmosphere conditions and Mach number, estimate an electronics thermal path, and explore circular Earth orbits.",
};

export default function ToolsPage() {
  return (
    <div className={styles.tools}>
      <header className={styles.intro}>
        <h1>Engineering Tools</h1>
        <p>Run a first-pass calculation for flight conditions, electronics cooling, or a circular Earth orbit.</p>
        <nav aria-label="Engineering calculators" className={styles.jumpLinks}>
          <a href="#atmosphere">Atmosphere &amp; Mach</a>
          <a href="#thermal">Electronics thermal path</a>
          <a href="#orbit">Circular orbit</a>
        </nav>
      </header>

      <section className={styles.tool} id="atmosphere" aria-labelledby="atmosphere-heading">
        <h2 id="atmosphere-heading">Standard atmosphere &amp; Mach</h2>
        <p>Find the speed of sound and Mach number at a given altitude and true airspeed.</p>
        <AtmosphereCalculator />
        <details className={styles.method}>
          <summary>Model and sources</summary>
          <p>
            The model covers 0–11,000 m of geopotential altitude. It starts at 288.15 K and 101.325 kPa,
            with a dry-air temperature lapse rate of 6.5 K/km. It uses the ideal-gas law for density
            and computes Mach as true airspeed divided by the local speed of sound. One knot is 1,852 m/h.
            These are standard conditions. Actual temperature and pressure vary with weather.
          </p>
          <ul>
            <li><a href="https://ntrs.nasa.gov/citations/19770009539">U.S. Standard Atmosphere, 1976</a></li>
            <li><a href="https://www.grc.nasa.gov/www/k-12/airplane/sound.html">NASA Glenn on speed of sound</a></li>
          </ul>
        </details>
      </section>

      <section className={styles.tool} id="thermal" aria-labelledby="thermal-heading">
        <h2 id="thermal-heading">Electronics thermal path</h2>
        <p>Estimate device, case, and heat-sink temperatures from dissipated power and a series of thermal resistances.</p>
        <ThermalCalculator />
        <details className={styles.method}>
          <summary>Model and sources</summary>
          <p>
            Start at ambient and add each temperature rise, ΔT = P × R. In this steady-state series model,
            all dissipated power passes through the case, the interface, and the heat sink. Use resistances
            that match the installation and airflow. The model omits transient heating and parallel heat paths.
          </p>
          <ul>
            <li><a href="https://www.ti.com/lit/an/spra953d/spra953d.pdf">Texas Instruments thermal metrics and their limits</a></li>
          </ul>
        </details>
      </section>

      <section className={styles.tool} id="orbit" aria-labelledby="orbit-heading">
        <h2 id="orbit-heading">Circular orbit</h2>
        <p>Estimate the period and speed of a satellite in an ideal, circular Earth orbit.</p>
        <OrbitCalculator />
        <details className={styles.method}>
          <summary>Model and sources</summary>
          <p>
            Add the altitude to a spherical reference radius of 6,378.137 km. With Earth&apos;s gravitational
            parameter μ = 398,600.4418 km³/s², circular speed is √(μ/r) and period is circumference divided
            by speed. The model omits drag, Earth&apos;s oblateness, and third-body effects. Very low calculated
            altitudes are mathematical cases where atmospheric drag prevents sustained orbits.
          </p>
          <ul>
            <li><a href="https://science.nasa.gov/solar-system/orbits-and-keplers-laws/">NASA on orbits and Kepler&apos;s laws</a></li>
          </ul>
        </details>
      </section>
    </div>
  );
}
