import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import esbuild from 'esbuild';

const tempDir = mkdtempSync(join(tmpdir(), 'elcano-tests-'));
const bundlePath = join(tempDir, 'no-markers-voyage.test.mjs');

try {
  await esbuild.build({
    entryPoints: [resolve('tests/no-markers-voyage.test.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: bundlePath,
    loader: { '.css': 'empty' },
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

  execFileSync(process.execPath, ['--test', bundlePath], { stdio: 'inherit' });
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
