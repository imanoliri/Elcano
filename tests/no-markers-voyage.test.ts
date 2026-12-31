import test from 'node:test';
import assert from 'node:assert/strict';
import { isLand } from '../src/world/geography';
import {
  DISCOVERIES,
  LANDMARKS,
  NO_MARKERS_DESTINATION,
  NO_MARKERS_START,
  NO_MARKERS_START_DATE_ISO,
  createNoMarkersVoyageState,
  stepNoMarkersVoyage,
  toPublicSnapshot,
  weatherVisibilityFactor,
} from '../src/no-markers-voyage';
import { windAt, currentAt } from '../src/world/environment';

test('all voyage coordinates sit in navigable water (not inside land-50m polygons)', () => {
  assert.equal(isLand(NO_MARKERS_START), false, `Start ${JSON.stringify(NO_MARKERS_START)} is on land`);
  assert.equal(isLand(NO_MARKERS_DESTINATION), false, `Destination ${JSON.stringify(NO_MARKERS_DESTINATION)} is on land`);

  for (const lm of LANDMARKS) {
    assert.equal(isLand(lm.position), false, `Landmark ${lm.id} (${lm.position.lat}, ${lm.position.lon}) is on land`);
  }
  for (const disc of DISCOVERIES) {
    assert.equal(isLand(disc.position), false, `Discovery ${disc.id} (${disc.position.lat}, ${disc.position.lon}) is on land`);
  }
});

test('public snapshot hides unsighted landmarks and destination coordinates', () => {
  const voyage = createNoMarkersVoyageState(NO_MARKERS_START);
  const time = new Date(NO_MARKERS_START_DATE_ISO);
  const wind = windAt(NO_MARKERS_START, time);
  const current = currentAt(NO_MARKERS_START, time);
  const snap = toPublicSnapshot(voyage, { time, elapsedHours: 0, ship: { position: NO_MARKERS_START, headingDeg: 285, speed: 0 } }, wind, current);

  assert.equal(snap.goalSighted, false);
  assert.equal(snap.arrived, false);
  assert.equal(snap.sightedLandmarks.length, 0);
  assert.equal(snap.discoveries.length, 0);
  assert.equal(snap.activeClue.stage, 0);

  const serialized = JSON.stringify(snap);
  assert.equal(serialized.includes(String(NO_MARKERS_DESTINATION.lat)), false, 'Destination lat leaked');
  assert.equal(serialized.includes(String(NO_MARKERS_DESTINATION.lon)), false, 'Destination lon leaked');
  assert.equal(serialized.includes('estaca-bares'), false, 'Unsighted landmark id leaked');
  assert.equal(serialized.includes('derelict-caravel'), false, 'Unvisited discovery id leaked');
});

test('weatherVisibilityFactor is deterministic and bounded', () => {
  const time = new Date(NO_MARKERS_START_DATE_ISO);
  const wind = windAt(NO_MARKERS_START, time);
  const a = weatherVisibilityFactor(NO_MARKERS_START, time, wind);
  const b = weatherVisibilityFactor(NO_MARKERS_START, time, wind);
  assert.deepEqual(a, b);
  assert.ok(a.factor >= 0.72 && a.factor <= 1.15, `Unexpected factor ${a.factor}`);
  assert.ok(a.skyCue.length > 5);
});

test('off-course discovery fires once, rewards supplies, and gives recovery cue without reset', () => {
  const start = createNoMarkersVoyageState(NO_MARKERS_START);
  const time = new Date(NO_MARKERS_START_DATE_ISO);
  const disc = DISCOVERIES.find((d) => d.id === 'gascon-barque')!;
  const world = {
    time,
    elapsedHours: 24,
    ship: { position: { ...disc.position }, headingDeg: 350, speed: 4 },
  };
  const wind = windAt(disc.position, time);
  const current = currentAt(disc.position, time);

  const step1 = stepNoMarkersVoyage(start, world, wind, current);
  assert.equal(step1.events.filter((e) => e.kind === 'discovery').length, 1);
  assert.ok(step1.supplyDelta.water > 0 && step1.supplyDelta.provisions > 0);
  assert.equal(step1.state.arrived, false);
  assert.ok(step1.state.found['gascon-barque']?.recoveryCue.includes('SSW'));

  // Stepping again at the same spot must NOT double-award supplies or events.
  const step2 = stepNoMarkersVoyage(step1.state, { ...world, elapsedHours: 25 }, wind, current);
  assert.equal(step2.events.filter((e) => e.kind === 'discovery').length, 0);
  assert.equal(step2.supplyDelta.water, 0);
  assert.equal(step2.supplyDelta.provisions, 0);
});

test('clue progression unlocks stage 1 at Cabo Peñas and stage 2 at Roman Watch-Tower, arrival only at Twin Isles', () => {
  let voyage = createNoMarkersVoyageState(NO_MARKERS_START);
  const time = new Date(NO_MARKERS_START_DATE_ISO);

  const penas = LANDMARKS.find((l) => l.id === 'cabo-penas')!;
  let res = stepNoMarkersVoyage(voyage, { time, elapsedHours: 40, ship: { position: { ...penas.position }, headingDeg: 270, speed: 5 } }, { x: 0, y: 0 }, { x: 0, y: 0 });
  voyage = res.state;
  assert.equal(voyage.activeClueStage, 1);
  assert.equal(voyage.goalSighted, false);
  assert.equal(voyage.arrived, false);

  const tower = LANDMARKS.find((l) => l.id === 'torre-hercules')!;
  res = stepNoMarkersVoyage(voyage, { time, elapsedHours: 80, ship: { position: { ...tower.position }, headingDeg: 250, speed: 5 } }, { x: 0, y: 0 }, { x: 0, y: 0 });
  voyage = res.state;
  assert.equal(voyage.activeClueStage, 2);
  assert.equal(voyage.goalSighted, false);

  res = stepNoMarkersVoyage(voyage, { time, elapsedHours: 120, ship: { position: { ...NO_MARKERS_DESTINATION }, headingDeg: 140, speed: 4 } }, { x: 0, y: 0 }, { x: 0, y: 0 });
  voyage = res.state;
  assert.equal(voyage.goalSighted, true);
  assert.equal(voyage.arrived, true);
  assert.ok(res.events.some((e) => e.kind === 'arrival'));
});
