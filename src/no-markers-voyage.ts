import { greatCircleDistanceNm, type EastNorthVector, type GeoPosition } from './world/coordinates';
import { weatherWindInfluenceAt } from './world/weather';

export const NO_MARKERS_MISSION_ID = 'no-markers-biscay';
export const NO_MARKERS_START_DATE_ISO = '1524-07-12T12:00:00Z';
export const NO_MARKERS_INITIAL_HEADING_DEG = 282;
export const NO_MARKERS_ARRIVAL_RADIUS_NM = 20;

export const NO_MARKERS_START: GeoPosition = { lat: 43.48, lon: -2.20 };
export const NO_MARKERS_DESTINATION: GeoPosition = { lat: 42.23, lon: -8.98 };

export type LandmarkId =
  | 'matxitxako'
  | 'picos-europa'
  | 'cabo-penas'
  | 'estaca-bares'
  | 'torre-hercules'
  | 'cabo-fisterra'
  | 'twin-isles';

export type SilhouetteKind =
  | 'watch-cliff'
  | 'white-peaks'
  | 'horn-cape'
  | 'sea-stacks'
  | 'roman-tower'
  | 'western-prow'
  | 'twin-isles';

export type DiscoveryId =
  | 'gascon-barque'
  | 'chapelle-whales'
  | 'cabo-mayor-hermitage'
  | 'derelict-caravel'
  | 'shearwater-flocks'
  | 'douro-caravel';

export type DiscoveryIconKind =
  | 'barque'
  | 'whales'
  | 'hermitage'
  | 'derelict'
  | 'shearwaters'
  | 'caravel';

export type LandmarkSpec = {
  id: LandmarkId;
  name: string;
  position: GeoPosition;
  silhouetteKind: SilhouetteKind;
  sightingRadiusNm: number;
  bearingHint: string;
  clueStageUnlocked: number;
  isGoal?: boolean;
  description: string;
};

export type SupplyDelta = {
  water: number;
  provisions: number;
  repairStores: number;
};

export type DiscoverySpec = {
  id: DiscoveryId;
  name: string;
  position: GeoPosition;
  radiusNm: number;
  iconKind: DiscoveryIconKind;
  supplyDelta: SupplyDelta;
  recoveryCue: string;
  journalNote: string;
};

export type RutterClue = {
  stage: number;
  title: string;
  summary: string;
  prose: string;
  windAdvice: string;
};

export const RUTTER_CLUES: readonly RutterClue[] = [
  {
    stage: 0,
    title: 'Leaf I · Out of Getaria',
    summary: 'Hold WNW off the cliffs with sea room; keep white peaks on the port beam.',
    prose:
      'Quit Getaria roadstead standing west-northwest with generous sea room off Matxitxako’s green cliff. Summer air pushes toward the shore, so never hug the surf closely — keep the pale teeth of Europa gleaming far to port across clear blue water. When a twin-notched limestone horn thrusts north into the swell ahead, break open the second leaf.',
    windAdvice: 'July Biscay winds push from NNW toward the Cantabrian lee shore, and the current sets east. Give the headlands a wide berth so you clear the shelf cleanly without grounding.',
  },
  {
    stage: 1,
    title: 'Leaf II · Past the Asturian Horn',
    summary: 'Follow the granite needles west until an old stone watch-tower lifts over the bow.',
    prose:
      'With Cabo Peñas astern, the sea swells longer from the open western ocean. Hold west along the rugged shelf until dark sea-stacks stand like needles off Estaca de Bares. From those stacks bear west-southwest: a pale Roman lantern-tower built on a headland will mark the gate to Galicia.',
    windAdvice: 'Beyond the Asturian horn the ocean swell lengthens and the wind often veers north. Keep the shore within half a day’s run so the Atlantic breeze does not set you past Galicia.',
  },
  {
    stage: 2,
    title: 'Leaf III · The Western Prow & Twin Isles',
    summary: 'Round the granite prow southward; listen for surf between two pale guardian islands.',
    prose:
      'Once the Roman tower drops astern, haul south-southwest to clear the steep prow of Cabo Fisterra where the land ends and the swells run unbroken. There turn cleanly south-southeast inside two days’ sail: where evening shearwaters stream east through white lagoon surf lie the Twin Isles Sanctuary.',
    windAdvice: 'Steady northerlies favour the run down the Galician coast. If the water warms and vineyards rise ashore, you have run too far south — beat back north-northwest for the twin peaks.',
  },
];

export const LANDMARKS: readonly LandmarkSpec[] = [
  {
    id: 'matxitxako',
    name: 'Cape Matxitxako Watch-Cliff',
    position: { lat: 43.49, lon: -2.76 },
    silhouetteKind: 'watch-cliff',
    sightingRadiusNm: 22,
    bearingHint: 'WNW along the Basque shelf',
    clueStageUnlocked: 0,
    description: 'Dark terraced basalt dropping straight into surf, with a lookout cairn on the brow. You have cleared Getaria cleanly.',
  },
  {
    id: 'picos-europa',
    name: 'White Peaks of Europa',
    position: { lat: 43.47, lon: -4.85 },
    silhouetteKind: 'white-peaks',
    sightingRadiusNm: 54,
    bearingHint: 'Pale sierra high on the port beam',
    clueStageUnlocked: 0,
    description: 'Chalk-white summer ridges rising far above the coastal haze — a reassuring mid-crossing fix that you remain well south of the empty gulf.',
  },
  {
    id: 'cabo-penas',
    name: 'Horn of Cabo Peñas',
    position: { lat: 43.69, lon: -5.85 },
    silhouetteKind: 'horn-cape',
    sightingRadiusNm: 38,
    bearingHint: 'Twin-notched limestone cape',
    clueStageUnlocked: 1,
    description: 'A long pale headland cleaving the Cantabrian swell. The pilot’s second rutter leaf opens: follow the coast west to the sea-stacks.',
  },
  {
    id: 'estaca-bares',
    name: 'Needles of Estaca de Bares',
    position: { lat: 43.84, lon: -7.69 },
    silhouetteKind: 'sea-stacks',
    sightingRadiusNm: 40,
    bearingHint: 'Black slate stacks in white surge',
    clueStageUnlocked: 1,
    description: 'Where Biscay’s green chop yields to long Atlantic rollers. Turn slightly south of west to sight the ancient tower.',
  },
  {
    id: 'torre-hercules',
    name: 'Roman Watch-Tower',
    position: { lat: 43.42, lon: -8.45 },
    silhouetteKind: 'roman-tower',
    sightingRadiusNm: 36,
    bearingHint: 'Square pale masonry on the bluff',
    clueStageUnlocked: 2,
    description: 'A weathered lantern-tower older than memory watches the harbour mouth. Break open the third rutter leaf: round Fisterra and turn south.',
  },
  {
    id: 'cabo-fisterra',
    name: 'Prow of Cabo Fisterra',
    position: { lat: 42.88, lon: -9.34 },
    silhouetteKind: 'western-prow',
    sightingRadiusNm: 38,
    bearingHint: 'Steep western granite prow',
    clueStageUnlocked: 2,
    description: 'The westernmost cliff where the Atlantic runs unbroken. Haul south-southeast along the coast — the sanctuary lies within a day and a half’s sail.',
  },
  {
    id: 'twin-isles',
    name: 'Twin Isles Sanctuary',
    position: { ...NO_MARKERS_DESTINATION },
    silhouetteKind: 'twin-isles',
    sightingRadiusNm: 32,
    bearingHint: 'Twin pale ridges framing calm emerald water',
    clueStageUnlocked: 2,
    isGoal: true,
    description: 'Two steep quartz-sand islands lock a silent turquoise cove against the Atlantic swell. You have arrived by wind, log, and eye alone.',
  },
];

export const DISCOVERIES: readonly DiscoverySpec[] = [
  {
    id: 'gascon-barque',
    name: 'French Biscay Drift',
    position: { lat: 44.65, lon: -3.20 },
    radiusNm: 38,
    iconKind: 'barque',
    supplyDelta: { water: 1.8, provisions: 1.0, repairStores: 0 },
    recoveryCue: 'Steer SSW until the twin-notched horn of Cabo Peñas or the green Basque shelf lifts again.',
    journalNote: 'A Gascon sardine barque hails you from the swell, trading fresh casks and salted pilchards. They warn you have drifted north into the French gulf.',
  },
  {
    id: 'chapelle-whales',
    name: 'Banc de la Chapelle Whales',
    position: { lat: 45.35, lon: -5.60 },
    radiusNm: 50,
    iconKind: 'whales',
    supplyDelta: { water: 0, provisions: 1.2, repairStores: 0 },
    recoveryCue: 'Turn SSW — the Cantabrian peaks and Horn of Cabo Peñas lie over a hundred miles below.',
    journalNote: 'Deep slate water boils with surfacing baleen whales and floating Sargasso weeds. The Biscay gyre sets far north here; the crew nets fresh mackerel before bearing south.',
  },
  {
    id: 'cabo-mayor-hermitage',
    name: 'Hermitage of Cabo Mayor',
    position: { lat: 43.52, lon: -3.45 },
    radiusNm: 15,
    iconKind: 'hermitage',
    supplyDelta: { water: 2.2, provisions: 0.9, repairStores: 0 },
    recoveryCue: 'Push WNW along the coast — the pale White Peaks rise ahead on the port beam.',
    journalNote: 'A bell rings from a tiny cliff-top chapel. Local boatmen row out with spring water and dark bread, confirming the Cantabrian cape lies straight west-northwest.',
  },
  {
    id: 'derelict-caravel',
    name: 'Derelict of the Azores Drift',
    position: { lat: 43.95, lon: -10.30 },
    radiusNm: 52,
    iconKind: 'derelict',
    supplyDelta: { water: 0, provisions: 1.0, repairStores: 1.5 },
    recoveryCue: 'Bear SE immediately — the Roman Watch-Tower and Cabo Fisterra lie downwind along the shelf.',
    journalNote: 'Past Galicia’s edge you sight an abandoned caravel wallowing in the blue swell. Your carpenter salvages pine spars, hemp rope, and dry biscuit before turning back southeast.',
  },
  {
    id: 'shearwater-flocks',
    name: 'Homing Shearwaters Offshore',
    position: { lat: 42.25, lon: -10.45 },
    radiusNm: 50,
    iconKind: 'shearwaters',
    supplyDelta: { water: 0, provisions: 0.8, repairStores: 0 },
    recoveryCue: 'Follow the dusk flight due East — the Twin Isles Sanctuary sits squarely on that latitude.',
    journalNote: 'Scores of dark shearwaters wheel low past the bowsprit in the late light, all flying stubbornly east toward unseen nesting cliffs.',
  },
  {
    id: 'douro-caravel',
    name: 'Douro Wine-Caravel',
    position: { lat: 41.50, lon: -9.18 },
    radiusNm: 44,
    iconKind: 'caravel',
    supplyDelta: { water: 1.5, provisions: 0.8, repairStores: 0 },
    recoveryCue: 'Haul NNW against the coast — the Twin Isles Sanctuary hides roughly 40 nm back north.',
    journalNote: 'The air smells faintly of warmed resin and valley vines. A Portuguese master hails you across the wake: “You’ve passed the Cíes in the haze — beat back north-northwest!”',
  },
];

export type SightingRecord = {
  id: LandmarkId;
  name: string;
  position: GeoPosition;
  silhouetteKind: SilhouetteKind;
  bearingDeg: number;
  distanceNm: number;
  elapsedHours: number;
  isGoal: boolean;
  description: string;
  bearingHint: string;
};

export type DiscoveryRecord = {
  id: DiscoveryId;
  name: string;
  position: GeoPosition;
  iconKind: DiscoveryIconKind;
  supplyDelta: SupplyDelta;
  recoveryCue: string;
  journalNote: string;
  elapsedHours: number;
};

export type JournalEntry = {
  id: string;
  kind: 'clue' | 'landmark' | 'discovery' | 'arrival';
  title: string;
  body: string;
  cue?: string;
  elapsedHours: number;
  silhouetteKind?: SilhouetteKind;
  iconKind?: DiscoveryIconKind;
  supplyDelta?: SupplyDelta;
};

export type NoMarkersEvent =
  | { kind: 'landmark'; landmark: SightingRecord; unlockedClue: RutterClue | null }
  | { kind: 'discovery'; discovery: DiscoveryRecord }
  | { kind: 'arrival'; elapsedHours: number };

export type NoMarkersVoyageState = {
  activeClueStage: number;
  sighted: Partial<Record<LandmarkId, SightingRecord>>;
  found: Partial<Record<DiscoveryId, DiscoveryRecord>>;
  journal: JournalEntry[];
  roughTrack: GeoPosition[];
  goalSighted: boolean;
  arrived: boolean;
};

export type NoMarkersPublicSnapshot = {
  activeClue: RutterClue;
  unlockedClues: RutterClue[];
  sightedLandmarks: SightingRecord[];
  discoveries: DiscoveryRecord[];
  totalLandmarks: number;
  totalDiscoveries: number;
  journal: JournalEntry[];
  roughTrack: GeoPosition[];
  shipPosition: GeoPosition;
  shipHeadingDeg: number;
  wind: EastNorthVector;
  current: EastNorthVector;
  visibilityFactor: number;
  visibilityLabel: string;
  skyCue: string;
  goalSighted: boolean;
  arrived: boolean;
  elapsedHours: number;
};

export type MinimalWorldView = {
  time: Date;
  elapsedHours: number;
  ship: {
    position: GeoPosition;
    headingDeg: number;
    speed: number;
  };
};

const DEG = Math.PI / 180;
const TRACK_SAMPLE_NM = 8;
const MAX_TRACK_POINTS = 160;

function bearingDeg(from: GeoPosition, to: GeoPosition): number {
  const lat1 = from.lat * DEG;
  const lat2 = to.lat * DEG;
  const dLon = (to.lon - from.lon) * DEG;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (Math.atan2(y, x) / DEG + 360) % 360;
}

export function compassPoint(deg: number): string {
  const points = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(((deg % 360) + 360) % 360 / 22.5) % 16;
  return points[index];
}

export function weatherVisibilityFactor(position: GeoPosition, time: Date, wind?: EastNorthVector): {
  factor: number;
  visibilityLabel: string;
  skyCue: string;
} {
  const storm = weatherWindInfluenceAt(position, time);
  const stormKn = Math.hypot(storm.x, storm.y);
  const windKn = wind ? Math.hypot(wind.x, wind.y) : stormKn;
  const chopFactor = Math.max(0, Math.min(1, (windKn - 12) / 18));
  const stormPenalty = Math.max(0, Math.min(0.28, stormKn / 32));
  const raw = 1.12 - chopFactor * 0.16 - stormPenalty;
  const factor = Math.max(0.72, Math.min(1.15, Number(raw.toFixed(3))));

  if (factor >= 1.05) {
    return { factor, visibilityLabel: 'Sharp', skyCue: 'Clear summer air — distant peaks sharp' };
  }
  if (factor >= 0.94) {
    return { factor, visibilityLabel: 'Fair', skyCue: 'Light ocean haze — headlands hold steady' };
  }
  if (factor >= 0.84) {
    return { factor, visibilityLabel: 'Trimmed', skyCue: 'Fresh Atlantic chop — spray trims horizon' };
  }
  return { factor, visibilityLabel: 'Short', skyCue: 'Squall mist on the sea — keep watch aloft' };
}

export function createNoMarkersVoyageState(startPosition: GeoPosition = NO_MARKERS_START): NoMarkersVoyageState {
  const firstClue = RUTTER_CLUES[0];
  return {
    activeClueStage: 0,
    sighted: {},
    found: {},
    journal: [
      {
        id: 'clue-0',
        kind: 'clue',
        title: firstClue.title,
        body: firstClue.prose,
        cue: firstClue.windAdvice,
        elapsedHours: 0,
      },
    ],
    roughTrack: [{ lat: startPosition.lat, lon: startPosition.lon }],
    goalSighted: false,
    arrived: false,
  };
}

export function stepNoMarkersVoyage(
  voyage: NoMarkersVoyageState,
  world: MinimalWorldView,
  wind: EastNorthVector,
  current: EastNorthVector,
): { state: NoMarkersVoyageState; events: NoMarkersEvent[]; supplyDelta: SupplyDelta } {
  void current;
  const pos = world.ship.position;
  const { factor: visFactor } = weatherVisibilityFactor(pos, world.time, wind);

  let next = voyage;
  const events: NoMarkersEvent[] = [];
  const supplyDelta: SupplyDelta = { water: 0, provisions: 0, repairStores: 0 };

  const lastTrack = next.roughTrack[next.roughTrack.length - 1];
  if (!lastTrack || greatCircleDistanceNm(lastTrack, pos) >= TRACK_SAMPLE_NM) {
    const trimmed = next.roughTrack.length >= MAX_TRACK_POINTS
      ? [...next.roughTrack.slice(next.roughTrack.length - MAX_TRACK_POINTS + 1), { lat: pos.lat, lon: pos.lon }]
      : [...next.roughTrack, { lat: pos.lat, lon: pos.lon }];
    next = { ...next, roughTrack: trimmed };
  }

  for (const landmark of LANDMARKS) {
    if (next.sighted[landmark.id]) continue;
    const distanceNm = greatCircleDistanceNm(pos, landmark.position);
    const effectiveRadius = landmark.sightingRadiusNm * visFactor;
    if (distanceNm > effectiveRadius) continue;

    const record: SightingRecord = {
      id: landmark.id,
      name: landmark.name,
      position: { ...landmark.position },
      silhouetteKind: landmark.silhouetteKind,
      bearingDeg: bearingDeg(pos, landmark.position),
      distanceNm,
      elapsedHours: world.elapsedHours,
      isGoal: Boolean(landmark.isGoal),
      description: landmark.description,
      bearingHint: landmark.bearingHint,
    };

    const unlockedStage = Math.max(next.activeClueStage, landmark.clueStageUnlocked);
    const unlockedClue = unlockedStage > next.activeClueStage
      ? RUTTER_CLUES.find((clue) => clue.stage === unlockedStage) ?? null
      : null;

    const entries: JournalEntry[] = [
      ...next.journal,
      {
        id: `landmark-${landmark.id}`,
        kind: 'landmark',
        title: `Sighted · ${landmark.name}`,
        body: landmark.description,
        cue: `${compassPoint(record.bearingDeg)} · ~${Math.round(distanceNm)} nm · ${landmark.bearingHint}`,
        elapsedHours: world.elapsedHours,
        silhouetteKind: landmark.silhouetteKind,
      },
    ];
    if (unlockedClue) {
      entries.push({
        id: `clue-${unlockedClue.stage}`,
        kind: 'clue',
        title: unlockedClue.title,
        body: unlockedClue.prose,
        cue: unlockedClue.windAdvice,
        elapsedHours: world.elapsedHours,
      });
    }

    next = {
      ...next,
      activeClueStage: unlockedStage,
      sighted: { ...next.sighted, [landmark.id]: record },
      journal: entries,
      goalSighted: next.goalSighted || Boolean(landmark.isGoal),
    };
    events.push({ kind: 'landmark', landmark: record, unlockedClue });
  }

  for (const discovery of DISCOVERIES) {
    if (next.found[discovery.id]) continue;
    const distanceNm = greatCircleDistanceNm(pos, discovery.position);
    if (distanceNm > discovery.radiusNm) continue;

    const record: DiscoveryRecord = {
      id: discovery.id,
      name: discovery.name,
      position: { ...discovery.position },
      iconKind: discovery.iconKind,
      supplyDelta: { ...discovery.supplyDelta },
      recoveryCue: discovery.recoveryCue,
      journalNote: discovery.journalNote,
      elapsedHours: world.elapsedHours,
    };

    supplyDelta.water += discovery.supplyDelta.water;
    supplyDelta.provisions += discovery.supplyDelta.provisions;
    supplyDelta.repairStores += discovery.supplyDelta.repairStores;

    next = {
      ...next,
      found: { ...next.found, [discovery.id]: record },
      journal: [
        ...next.journal,
        {
          id: `discovery-${discovery.id}`,
          kind: 'discovery',
          title: `Discovery · ${discovery.name}`,
          body: discovery.journalNote,
          cue: discovery.recoveryCue,
          elapsedHours: world.elapsedHours,
          iconKind: discovery.iconKind,
          supplyDelta: { ...discovery.supplyDelta },
        },
      ],
    };
    events.push({ kind: 'discovery', discovery: record });
  }

  if (!next.arrived && greatCircleDistanceNm(pos, NO_MARKERS_DESTINATION) <= NO_MARKERS_ARRIVAL_RADIUS_NM) {
    next = {
      ...next,
      goalSighted: true,
      arrived: true,
      journal: [
        ...next.journal,
        {
          id: 'arrival-twin-isles',
          kind: 'arrival',
          title: 'Anchor Dropped · Twin Isles Sanctuary',
          body: 'Safe behind the twin quartz-sand ridges. No chart arrow guided this run — only wind, wake, log, and eye.',
          elapsedHours: world.elapsedHours,
          silhouetteKind: 'twin-isles',
        },
      ],
    };
    events.push({ kind: 'arrival', elapsedHours: world.elapsedHours });
  }

  return { state: next, events, supplyDelta };
}

/**
 * Player-knowledge projection only. Never includes coordinates or names of
 * unsighted landmarks, unvisited discoveries, or the hidden destination.
 */
export function toPublicSnapshot(
  voyage: NoMarkersVoyageState,
  world: MinimalWorldView,
  wind: EastNorthVector,
  current: EastNorthVector,
): NoMarkersPublicSnapshot {
  const vis = weatherVisibilityFactor(world.ship.position, world.time, wind);
  const unlockedClues = RUTTER_CLUES.filter((clue) => clue.stage <= voyage.activeClueStage);
  const activeClue = unlockedClues[unlockedClues.length - 1] ?? RUTTER_CLUES[0];
  const sightedLandmarks = Object.values(voyage.sighted).filter((item): item is SightingRecord => Boolean(item));
  const discoveries = Object.values(voyage.found).filter((item): item is DiscoveryRecord => Boolean(item));

  return {
    activeClue,
    unlockedClues,
    sightedLandmarks,
    discoveries,
    totalLandmarks: LANDMARKS.length,
    totalDiscoveries: DISCOVERIES.length,
    journal: voyage.journal,
    roughTrack: voyage.roughTrack,
    shipPosition: { lat: world.ship.position.lat, lon: world.ship.position.lon },
    shipHeadingDeg: world.ship.headingDeg,
    wind: { x: wind.x, y: wind.y },
    current: { x: current.x, y: current.y },
    visibilityFactor: vis.factor,
    visibilityLabel: vis.visibilityLabel,
    skyCue: vis.skyCue,
    goalSighted: voyage.goalSighted,
    arrived: voyage.arrived,
    elapsedHours: world.elapsedHours,
  };
}

export function formatSupplyBonus(delta: SupplyDelta): string {
  const parts: string[] = [];
  if (delta.water > 0) parts.push(`+${delta.water.toFixed(1)} t water`);
  if (delta.provisions > 0) parts.push(`+${delta.provisions.toFixed(1)} t provisions`);
  if (delta.repairStores > 0) parts.push(`+${delta.repairStores.toFixed(1)} t repairs`);
  return parts.join(' · ');
}
