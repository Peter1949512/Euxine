"use client";

import { useId, useState } from "react";
import {
  ABSOLUTE_ZERO_C,
  TROPOSPHERE_LIMIT_M,
  circularOrbit,
  electronicsThermalPath,
  standardAtmosphere,
} from "@/lib/engineering";
import styles from "./tools.module.css";

function formatNumber(value: number, precision: number) {
  if (Math.abs(value) >= 1e7 || (value !== 0 && Math.abs(value) < 10 ** -precision)) {
    return value.toExponential(2);
  }
  return new Intl.NumberFormat("en-US", { minimumFractionDigits: precision, maximumFractionDigits: precision }).format(value);
}

function readNumber(value: string) {
  return value.trim() === "" ? NaN : Number(value);
}

interface Reading {
  label: string;
  value: string;
}

interface NumberInputProps {
  label: string;
  value: string;
  min: number;
  max?: number;
  onChange: (value: string) => void;
}

function NumberInput({ label, value, min, max, onChange }: NumberInputProps) {
  const id = useId();
  const number = readNumber(value);
  let error: string | undefined;
  if (!Number.isFinite(number)) {
    error = "Enter a finite number.";
  } else if (number < min || (max !== undefined && number > max)) {
    error = max === undefined ? `Enter ${min} or greater.` : `Enter a value from ${min} to ${max.toLocaleString("en-US")}.`;
  }

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        step="any"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && <p className={styles.error} id={`${id}-error`}>{error}</p>}
    </div>
  );
}

function Readings({ label, primary, secondary }: { label: string; primary: Reading | null; secondary: Reading[] }) {
  return (
    <div className={styles.readings}>
      <output aria-label={label} className={styles.output}>
        {primary ? <><span>{primary.label}</span><strong>{primary.value}</strong></> : "No result. Check values and use a smaller magnitude if needed."}
      </output>
      {secondary.length > 0 && (
        <dl className={styles.secondary}>
          {secondary.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export function AtmosphereCalculator() {
  const [altitude, setAltitude] = useState("0");
  const [airspeed, setAirspeed] = useState("250");
  const result = standardAtmosphere(readNumber(altitude), readNumber(airspeed));

  return (
    <div className={styles.calculator}>
      <div className={styles.inputs}>
        <NumberInput label="Altitude (m)" value={altitude} min={0} max={TROPOSPHERE_LIMIT_M} onChange={setAltitude} />
        <NumberInput label="True airspeed (kt)" value={airspeed} min={0} onChange={setAirspeed} />
      </div>
      <Readings
        label="Mach calculation"
        primary={result && { label: "Mach number", value: formatNumber(result.mach, 3) }}
        secondary={result ? [
          { label: "Speed of sound", value: `${formatNumber(result.soundSpeedMps, 1)} m/s` },
          { label: "Temperature", value: `${formatNumber(result.temperatureC, 1)} °C` },
          { label: "Pressure", value: `${formatNumber(result.pressureKpa, 2)} kPa` },
          { label: "Density", value: `${formatNumber(result.densityKgM3, 3)} kg/m³` },
        ] : []}
      />
    </div>
  );
}

const thermalStages = [
  { name: "Device to case", label: "Device to case (°C/W)" },
  { name: "Case to sink", label: "Case to sink (°C/W)" },
  { name: "Sink to ambient", label: "Sink to ambient (°C/W)" },
] as const;

export function ThermalCalculator() {
  const [power, setPower] = useState("12");
  const [ambient, setAmbient] = useState("25");
  const [deviceToCase, setDeviceToCase] = useState("0.8");
  const [caseToSink, setCaseToSink] = useState("0.2");
  const [sinkToAmbient, setSinkToAmbient] = useState("2");
  const stageInputs = [
    { value: deviceToCase, onChange: setDeviceToCase },
    { value: caseToSink, onChange: setCaseToSink },
    { value: sinkToAmbient, onChange: setSinkToAmbient },
  ];
  const result = electronicsThermalPath(readNumber(power), readNumber(ambient), [
    readNumber(deviceToCase), readNumber(caseToSink), readNumber(sinkToAmbient),
  ]);
  const largestRise = result ? Math.max(...result.rises) : 0;

  return (
    <div className={styles.calculator}>
      <div className={styles.inputs}>
        <NumberInput label="Dissipated power (W)" value={power} min={0} onChange={setPower} />
        <NumberInput label="Ambient temperature (°C)" value={ambient} min={ABSOLUTE_ZERO_C} onChange={setAmbient} />
        {thermalStages.map(({ name, label }, index) => (
          <NumberInput key={name} label={label} min={0} {...stageInputs[index]} />
        ))}
      </div>
      <div>
        <Readings
          label="Thermal path calculation"
          primary={result && { label: "Device temperature", value: `${formatNumber(result.deviceC, 1)} °C` }}
          secondary={result ? [
            { label: "Case temperature", value: `${formatNumber(result.caseC, 1)} °C` },
            { label: "Sink temperature", value: `${formatNumber(result.sinkC, 1)} °C` },
            { label: "Total resistance", value: `${formatNumber(result.totalResistance, 2)} °C/W` },
          ] : []}
        />
        {result && (
          <div className={styles.thermalProfile}>
            <h3>Temperature drop by stage</h3>
            <ul>
              {thermalStages.map(({ name }, index) => {
                const drop = result.rises[index];
                return (
                  <li key={name}>
                    <span>{name}</span>
                    <span>{formatNumber(drop, 1)} °C</span>
                    <span className={styles.track} aria-hidden="true">
                      <span style={{ width: `${largestRise > 0 ? 100 * (drop / largestRise) : 0}%` }} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export function OrbitCalculator() {
  const [altitude, setAltitude] = useState("400");
  const result = circularOrbit(readNumber(altitude));

  return (
    <div className={styles.calculator}>
      <div className={styles.inputs}>
        <NumberInput label="Orbit altitude (km)" value={altitude} min={0} onChange={setAltitude} />
      </div>
      <Readings
        label="Orbit calculation"
        primary={result && { label: "Orbital period", value: `${formatNumber(result.periodMinutes, 1)} min` }}
        secondary={result ? [
          { label: "Circular speed", value: `${formatNumber(result.speedKmS, 3)} km/s` },
          { label: "Orbital radius", value: `${formatNumber(result.radiusKm, 1)} km` },
          { label: "Orbits per 24 hours", value: formatNumber(result.orbitsPerDay, 2) },
        ] : []}
      />
    </div>
  );
}
