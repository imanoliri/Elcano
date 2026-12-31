import {
  stepWorld,
  windAt,
  currentAt,
  type WorldState,
} from '../src/simulation';
import {
  NO_MARKERS_DESTINATION,
  NO_MARKERS_INITIAL_HEADING_DEG,
  NO_MARKERS_START,
  NO_MARKERS_START_DATE_ISO,
  createNoMarkersVoyageState,
  stepNoMarkersVoyage,
  type DiscoveryId,
  type LandmarkId,
  type NoMarkersVoyageState,
} from '../src/no-markers-voyage';
import { greatCircleDistanceNm } from '../src/world/coordinates';
import { loadoutFromParams, suppliesFromLoadout } from '../src/provisioning';

type RouteId =
  | 'optimal-clues'
  | 'wind-drifted'
  | 'north-french-drift'
  | 'cantabrian-bight-detour'
  | 'atlantic-overshoot'
  | 'southern-overshoot'
  | 'shearwater-offshore-west';

type RouteResult = {
  id: RouteId;
  arrived: boolean;
  days: number;
  distanceNm: number;
  landmarksSighted: LandmarkId[];
  discoveriesFound: DiscoveryId[];
  waterBonus: number;
  provisionsBonus: number;
  repairBonus: number;
  finalPos: { lat: number; lon: number };
  finalDistToGoalNm: number;
  notes: string[];
};

const DT_HOURS = 0.5;
const MAX_HOURS = 24 * 22;

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function vectorBearingDeg(x: number, y: number): number {
  return normalizeDeg((Math.atan2(x, y) * 180) / Math.PI);
}

function signedAngleDiff(target: number, current: number): number {
  return ((target - current + 540) % 360) - 180;
}

/**
 * Simple leeway-aware steering toward a compass course chosen strictly from
 * player-known state (clues, sighted landmarks, found discoveries, wind, current).
 */
function chooseDesiredCourse(
  id: RouteId,
  voyage: NoMarkersVoyageState,
  world: WorldState,
  memo: Record<string, boolean>,
): number {
  const pos = world.ship.position;
  const s = voyage.sighted;
  const f = voyage.found;

  // Once the Twin Isles Sanctuary is physically sighted, visually close in
  // (except while simulating the intentional southern-overshoot missed landfall in haze).
  const simulatingMissedSanctuary = id === 'southern-overshoot' && s['cabo-fisterra'] && !f['douro-caravel'] && !memo.recoveredSouth;
  if (s['twin-isles'] && !simulatingMissedSanctuary) {
    const dLat = s['twin-isles'].position.lat - pos.lat;
    const dLon = (s['twin-isles'].position.lon - pos.lon) * Math.cos((pos.lat * Math.PI) / 180);
    return vectorBearingDeg(dLon, dLat);
  }

  // Handle deliberate wrong-turn detours first (using ONLY discovery recovery cues once triggered)
  if (id === 'north-french-drift') {
    if (!f['gascon-barque'] && !f['chapelle-whales'] && !memo.recoveredNorth) {
      // Beat north in true sailing tacks (W 276° to stay out of irons as wind shifts toward 135°-150°,
      // then NNE 020° into the French gulf to meet gascon-barque / chapelle-whales).
      if (!memo.northLegStarted && pos.lon < -3.6) memo.northLegStarted = true;
      if (memo.northLegStarted && pos.lon > -2.8) memo.northLegStarted = false;
      return memo.northLegStarted ? 20 : 276;
    }
    memo.recoveredNorth = true;
    if (!s['cabo-penas'] && !s['estaca-bares']) {
      return 212; // Recovery cue: "Steer SSW" until sighting the Asturian horn
    }
  }

  if (id === 'cantabrian-bight-detour') {
    if (!f['cabo-mayor-hermitage'] && !memo.recoveredBight && !s['cabo-penas']) {
      return 264; // Intentional dip toward the inner Cantabrian shore
    }
    if (f['cabo-mayor-hermitage']) {
      memo.recoveredBight = true;
    }
  }

  if (id === 'atlantic-overshoot') {
    if (s['estaca-bares'] && !f['derelict-caravel'] && !memo.recoveredWest) {
      return 282; // Fail to turn WSW past Estaca de Bares
    }
    if (f['derelict-caravel']) {
      memo.recoveredWest = true;
      if (!s['torre-hercules'] && !s['cabo-fisterra']) {
        return 128; // Recovery cue: "Bear SE immediately"
      }
    }
  }

  if (id === 'southern-overshoot') {
    if (s['cabo-fisterra'] && !f['douro-caravel'] && !memo.recoveredSouth) {
      return pos.lat > 42.15 ? 196 : 148; // Stand offshore past Twin Isles haze, then close Portuguese coast
    }
    if (f['douro-caravel']) {
      memo.recoveredSouth = true;
      // Beat back north-northwest (tacking slightly offshore if near land)
      return pos.lon > -9.25 ? 328 : 28;
    }
  }

  if (id === 'shearwater-offshore-west') {
    if (s['cabo-fisterra'] && !f['shearwater-flocks'] && !memo.recoveredShearwaters) {
      return 236; // Swing offshore WSW into the Atlantic
    }
    if (f['shearwater-flocks']) {
      memo.recoveredShearwaters = true;
      return 90; // Follow dusk shearwaters due East
    }
  }

  // Standard rutter-guided progression (never reads destination or unsighted coords)
  // Exact spherical corridor bearings: 282° -> 276° -> 233° -> 230° -> 158°
  if (id === 'wind-drifted') {
    // Raw compass headings without leeway/current compensation — shows real wind/current drift
    if (s['cabo-fisterra']) return 160;
    if (s['torre-hercules']) return 232;
    if (s['estaca-bares']) return 234;
    if (s['cabo-penas']) return 278;
    if (s['matxitxako']) return 282;
    return 282;
  }

  if (s['cabo-fisterra']) return 158;
  if (s['torre-hercules']) return 230;
  if (s['estaca-bares']) return 233;
  if (s['cabo-penas']) return 276;
  if (s['picos-europa']) return 280;
  if (s['matxitxako']) return 282;
  return 282;
}

function runRoute(id: RouteId): RouteResult {
  const loadout = loadoutFromParams(new URLSearchParams(), 'caravel');
  let world: WorldState = {
    time: new Date(NO_MARKERS_START_DATE_ISO),
    elapsedHours: 0,
    ship: { position: { ...NO_MARKERS_START }, headingDeg: NO_MARKERS_INITIAL_HEADING_DEG, speed: 0 },
    destination: { ...NO_MARKERS_DESTINATION },
    expedition: suppliesFromLoadout(loadout),
  };
  let voyage = createNoMarkersVoyageState(world.ship.position);
  const memo: Record<string, boolean> = {};
  let distanceNm = 0;
  let waterBonus = 0;
  let provisionsBonus = 0;
  let repairBonus = 0;
  const notes: string[] = [];

  for (let elapsed = 0; elapsed < MAX_HOURS; elapsed += DT_HOURS) {
    const wind = windAt(world.ship.position, world.time);
    const current = currentAt(world.ship.position, world.time);
    const desiredCourse = chooseDesiredCourse(id, voyage, world, memo);

    // Real seamanship: if the ship touches a lee shore, claw seaward first.
    let headingTarget = desiredCourse;
    if (world.ship.speed < 0.05 && elapsed > 0) {
      headingTarget = world.ship.position.lon > -8.6 ? 330 : 280;
    } else if (id !== 'wind-drifted') {
      const currentBearing = vectorBearingDeg(current.x, current.y);
      const cross = Math.sin(((currentBearing - desiredCourse) * Math.PI) / 180) * Math.hypot(current.x, current.y);
      headingTarget = normalizeDeg(desiredCourse - cross * 8);
    }

    const diff = signedAngleDiff(headingTarget, world.ship.headingDeg);
    const turn = Math.max(-6, Math.min(6, diff));
    world.ship.headingDeg = normalizeDeg(world.ship.headingDeg + turn * DT_HOURS * 2.2);

    const prevPos = world.ship.position;
    world = stepWorld(world, DT_HOURS, 1.0);
    distanceNm += greatCircleDistanceNm(prevPos, world.ship.position);

    const step = stepNoMarkersVoyage(voyage, world, wind, current);
    voyage = step.state;
    waterBonus += step.supplyDelta.water;
    provisionsBonus += step.supplyDelta.provisions;
    repairBonus += step.supplyDelta.repairStores;

    for (const ev of step.events) {
      if (ev.kind === 'landmark') {
        notes.push(`D${(world.elapsedHours / 24).toFixed(1)} Sighted ${ev.landmark.id} (~${Math.round(ev.landmark.distanceNm)}nm)`);
      } else if (ev.kind === 'discovery') {
        notes.push(`D${(world.elapsedHours / 24).toFixed(1)} Found ${ev.discovery.id}`);
      } else if (ev.kind === 'arrival') {
        notes.push(`D${(world.elapsedHours / 24).toFixed(1)} Arrived Twin Isles`);
      }
    }

    if (voyage.arrived) break;
  }

  return {
    id,
    arrived: voyage.arrived,
    days: Number((world.elapsedHours / 24).toFixed(2)),
    distanceNm: Math.round(distanceNm),
    landmarksSighted: Object.keys(voyage.sighted) as LandmarkId[],
    discoveriesFound: Object.keys(voyage.found) as DiscoveryId[],
    waterBonus: Number(waterBonus.toFixed(1)),
    provisionsBonus: Number(provisionsBonus.toFixed(1)),
    repairBonus: Number(repairBonus.toFixed(1)),
    finalPos: { lat: Number(world.ship.position.lat.toFixed(2)), lon: Number(world.ship.position.lon.toFixed(2)) },
    finalDistToGoalNm: Math.round(greatCircleDistanceNm(world.ship.position, NO_MARKERS_DESTINATION)),
    notes,
  };
}

const ROUTES: RouteId[] = [
  'optimal-clues',
  'wind-drifted',
  'north-french-drift',
  'cantabrian-bight-detour',
  'atlantic-overshoot',
  'southern-overshoot',
  'shearwater-offshore-west',
];

const results = ROUTES.map((routeId) => {
  const res = runRoute(routeId);
  console.error(`[playtest] ${res.id}: arrived=${res.arrived} days=${res.days} nm=${res.distanceNm} sights=${res.landmarksSighted.length} finds=${res.discoveriesFound.join(',') || 'none'} final=${res.finalPos.lat},${res.finalPos.lon} distGoal=${res.finalDistToGoalNm}nm`);
  return res;
});
console.log(JSON.stringify(results, null, 2));

const failed = results.filter((r) => !r.arrived);
if (failed.length > 0) {
  console.error(`FAIL: ${failed.length}/${results.length} routes did not reach Twin Isles Sanctuary: ${failed.map((f) => f.id).join(', ')}`);
  process.exit(1);
}
