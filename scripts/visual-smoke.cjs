'use strict';
const { chromium, devices } = require('playwright');

const base = process.env.ELCANO_SMOKE_URL || 'http://127.0.0.1:4173';
const routes = [
  ['start', 'elcano-mobile-start.png'],
  ['follow', 'elcano-mobile-follow.png'],
  ['deep', 'elcano-mobile-deep.png'],
  ['south-pole', 'elcano-mobile-south-pole.png'],
  ['sailing', 'elcano-mobile-sailing.png'],
];

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext(devices['Pixel 7']);
    const page = await context.newPage();
    for (const [mode, outFile] of routes) {
      await page.goto(`${base}/?visual-smoke=${mode}`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('canvas');
      await page.waitForTimeout(2000);
      await page.screenshot({ path: outFile });
      console.log(`Captured ${outFile}`);
    }
  } finally {
    await browser.close();
  }
})();
