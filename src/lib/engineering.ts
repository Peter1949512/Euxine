export const TROPOSPHERE_LIMIT_M = 11_000;
export const ABSOLUTE_ZERO_C = -273.15;
export const EARTH_RADIUS_KM = 6_378.137;
export const EARTH_GRAVITATIONAL_PARAMETER = 398_600.4418; // km³/s²

const SEA_LEVEL_K = 288.15;
const SEA_LEVEL_PA = 101_325;
const GRAVITY_M_S2 = 9.80665;
const LAPSE_K_PER_M = 0.0065;
const DRY_AIR_R = 287.05287;
const DRY_AIR_GAMMA = 1.4;
const KNOT_TO_M_S = 1852 / 3600;

function isNonnegative(value: number) {
  return Number.isFinite(value) && value >= 0;
}

export function standardAtmosphere(altitudeM: number, trueAirspeedKt: number) {
  if (!isNonnegative(altitudeM) || altitudeM > TROPOSPHERE_LIMIT_M || !isNonnegative(trueAirspeedKt)) return null;

  const temperatureK = SEA_LEVEL_K - LAPSE_K_PER_M * altitudeM;
  const pressurePa = SEA_LEVEL_PA * (temperatureK / SEA_LEVEL_K) ** (GRAVITY_M_S2 / (LAPSE_K_PER_M * DRY_AIR_R));
  const soundSpeedMps = Math.sqrt(DRY_AIR_GAMMA * DRY_AIR_R * temperatureK);

  return {
    temperatureC: temperatureK + ABSOLUTE_ZERO_C,
    pressureKpa: pressurePa / 1000,
    densityKgM3: pressurePa / (DRY_AIR_R * temperatureK),
    soundSpeedMps,
    mach: trueAirspeedKt * KNOT_TO_M_S / soundSpeedMps,
  };
}

export function electronicsThermalPath(powerW: number, ambientC: number, resistances: readonly [number, number, number]) {
  if (!isNonnegative(powerW) || !resistances.every(isNonnegative) || !Number.isFinite(ambientC) || ambientC < ABSOLUTE_ZERO_C) return null;

  const [deviceToCase, caseToSink, sinkToAmbient] = resistances;
  const totalResistance = deviceToCase + caseToSink + sinkToAmbient;
  const sinkC = ambientC + powerW * sinkToAmbient;
  const caseC = sinkC + powerW * caseToSink;
  const deviceC = caseC + powerW * deviceToCase;
  if (![totalResistance, sinkC, caseC, deviceC].every(Number.isFinite)) return null;

  return {
    totalResistance,
    deviceC,
    caseC,
    sinkC,
    rises: [powerW * deviceToCase, powerW * caseToSink, powerW * sinkToAmbient] as const,
  };
}

export function circularOrbit(altitudeKm: number) {
  if (!isNonnegative(altitudeKm)) return null;

  const radiusKm = EARTH_RADIUS_KM + altitudeKm;
  const speedKmS = Math.sqrt(EARTH_GRAVITATIONAL_PARAMETER / radiusKm);
  const periodMinutes = (2 * Math.PI / 60) * (radiusKm / speedKmS);
  if (!Number.isFinite(periodMinutes)) return null;

  return { radiusKm, speedKmS, periodMinutes, orbitsPerDay: 1440 / periodMinutes };
}
