import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import esbuild from 'esbuild';

const requireDir = mkdtempSync(join(tmpdir(), 'elcano-playtest-'));
const tempDir = requireDir;
const bundlePath = join(tempDir, 'playtest.mjs');

// Skip only the 672-ray HUD proximity-badge probe (`nearestLand`) in headless playtests;
// real `resolveLandCollision` (land-50m.json), wind, current, and sighting logic stay 100% authentic.
const skipHudProximityPlugin = {
  name: 'skip-hud-proximity',
  setup(build) {
    build.onLoad({ filter: /coastal-navigation\.ts$/ }, (args) => {
      const source = readFileSync(args.path, 'utf8');
      const patched = source.replace(
        'export function reportCoastalState(position: GeoPosition, collided = false) {',
        'export function reportCoastalState(_position: GeoPosition, collided = false) { lastWaterState = collided ? "aground" : "deep"; return;',
      );
      return { contents: patched, loader: 'ts' };
    });
  },
};

try {
  await esbuild.build({
    entryPoints: [resolve('scripts/playtest-driver.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: bundlePath,
    loader: { '.css': 'empty' },
    plugins: [skipHudProximityPlugin],
    banner: {
      js: [
        'if (typeof globalThis.window === "undefined") {',
        '  globalThis.window = {',
        '    location: { search: "", href: "http://127.0.0.1/" },',
        '    addEventListener() {},',
        '    removeEventListener() {},',
        '    dispatchEvent() { return true; },',
        '  };',
        '}',
        'if (typeof globalThis.CustomEvent === "undefined") {',
        '  globalThis.CustomEvent = class CustomEvent { constructor(type, init) { this.type = type; this.detail = init?.detail; } };',
        '}',
        'if (typeof globalThis.document === "undefined") {',
        '  globalThis.document = { querySelector() { return null; }, querySelectorAll() { return []; } };',
        '}',
        'if (typeof globalThis.requestAnimationFrame === "undefined") {',
        '  globalThis.requestAnimationFrame = () => 0;',
        '}',
      ].join('\n'),
    },
  });

  execFileSync(process.execPath, [bundlePath], { stdio: 'inherit' });
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
