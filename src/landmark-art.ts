import type { DiscoveryIconKind, NoMarkersPublicSnapshot, SilhouetteKind } from './no-markers-voyage';
import { compassPoint } from './no-markers-voyage';

function frameSvg(body: string, label: string, width = 220, height = 84): string {
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}" class="nm-vignette-svg" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="nm-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0b2434"/>
        <stop offset="68%" stop-color="#1f495e"/>
        <stop offset="100%" stop-color="#3c626d"/>
      </linearGradient>
      <linearGradient id="nm-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#123a4f"/>
        <stop offset="100%" stop-color="#071923"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" rx="8" fill="url(#nm-sky)"/>
    <circle cx="${width - 34}" cy="19" r="9" fill="rgba(234,208,152,.22)"/>
    <circle cx="${width - 34}" cy="19" r="4.5" fill="rgba(247,232,191,.78)"/>
    ${body}
    <rect x="0" y="61" width="${width}" height="23" fill="url(#nm-sea)"/>
    <path d="M0 64 Q24 61 48 64 T96 64 T144 64 T192 64 T220 64" fill="none" stroke="rgba(234,208,152,.28)" stroke-width="1"/>
    <path d="M12 72 Q42 69 72 72 T132 72 T192 72" fill="none" stroke="rgba(166,220,232,.22)" stroke-width="1"/>
  </svg>`;
}

export function renderLandmarkSvg(kind: SilhouetteKind, name: string = kind): string {
  switch (kind) {
    case 'watch-cliff':
      return frameSvg(
        `<path d="M16 62 L38 42 L74 37 L96 22 L126 26 L138 44 L152 62 Z" fill="#172a33" stroke="#d8bd84" stroke-width="1.2"/>
         <path d="M96 22 L106 25 L102 36 L92 35 Z" fill="#2c414b"/>
         <rect x="104" y="14" width="6" height="10" fill="#e6cfa0"/>
         <polygon points="103,14 111,14 107,9" fill="#d3a858"/>
         <path d="M132 61 Q148 56 164 61" fill="none" stroke="rgba(244,239,230,.55)" stroke-width="1.5"/>`,
        `${name} silhouette`,
      );
    case 'white-peaks':
      return frameSvg(
        `<path d="M0 62 L28 45 L58 29 L78 41 L104 16 L124 38 L148 24 L176 44 L204 51 L220 62 Z" fill="#223b47" stroke="rgba(234,208,152,.35)" stroke-width="1"/>
         <path d="M104 16 L116 29 L109 28 L104 33 L99 27 L91 30 Z" fill="#efe7d4"/>
         <path d="M58 29 L67 36 L60 35 L54 38 L49 34 Z" fill="#e7dec8"/>
         <path d="M148 24 L157 32 L149 31 L143 34 Z" fill="#e2d9c2"/>
         <path d="M0 57 Q70 50 130 56 T220 55" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2"/>`,
        `${name} silhouette`,
      );
    case 'horn-cape':
      return frameSvg(
        `<path d="M10 62 L46 47 L88 45 L118 20 L127 29 L142 18 L178 46 L206 62 Z" fill="#182d38" stroke="#ead098" stroke-width="1.2"/>
         <path d="M118 20 L127 29 L123 62 L106 62 Z" fill="rgba(240,224,185,.13)"/>
         <path d="M142 18 L172 48 L158 62 L139 62 Z" fill="rgba(240,224,185,.08)"/>`,
        `${name} silhouette`,
      );
    case 'sea-stacks':
      return frameSvg(
        `<path d="M22 62 L32 34 L40 62 Z M56 62 L64 20 L74 62 Z M86 62 L92 38 L100 62 Z M124 62 L134 15 L144 33 L152 62 Z M168 62 L176 31 L188 62 Z" fill="#11222b" stroke="#d5bc88" stroke-width="1.1"/>
         <path d="M18 62 Q40 56 66 62 T116 62 T164 62 T206 62" fill="none" stroke="rgba(247,240,223,.6)" stroke-width="1.8"/>`,
        `${name} silhouette`,
      );
    case 'roman-tower':
      return frameSvg(
        `<path d="M0 62 L44 50 L118 46 L176 54 L220 62 Z" fill="#1a2f39" stroke="rgba(234,208,152,.38)" stroke-width="1"/>
         <rect x="98" y="18" width="24" height="30" rx="1" fill="#e6d6b4" stroke="#534632" stroke-width="1"/>
         <rect x="103" y="12" width="14" height="7" fill="#d9c396" stroke="#534632" stroke-width="1"/>
         <line x1="98" y1="28" x2="122" y2="28" stroke="#6f5f46" stroke-width="1"/>
         <line x1="98" y1="38" x2="122" y2="38" stroke="#6f5f46" stroke-width="1"/>
         <circle cx="110" cy="10" r="3" fill="#ffd97d"/>
         <circle cx="110" cy="10" r="8" fill="rgba(255,217,125,.24)"/>`,
        `${name} silhouette`,
      );
    case 'western-prow':
      return frameSvg(
        `<path d="M0 62 L48 56 L104 38 L138 14 L158 62 Z" fill="#13252f" stroke="#e0c387" stroke-width="1.3"/>
         <path d="M138 14 L158 62 L134 62 L126 36 Z" fill="#213a46"/>
         <path d="M148 61 Q164 53 182 61 T216 61" fill="none" stroke="rgba(247,240,223,.65)" stroke-width="1.8"/>`,
        `${name} silhouette`,
      );
    case 'twin-isles':
      return frameSvg(
        `<path d="M16 62 L46 31 L82 28 L104 62 Z" fill="#1f3f44" stroke="#f0d394" stroke-width="1.4"/>
         <path d="M118 62 L144 33 L178 29 L204 62 Z" fill="#1f3f44" stroke="#f0d394" stroke-width="1.4"/>
         <path d="M52 58 Q74 53 96 58" fill="none" stroke="#efe6cf" stroke-width="1.8"/>
         <path d="M126 58 Q152 53 176 58" fill="none" stroke="#efe6cf" stroke-width="1.8"/>
         <rect x="101" y="54" width="20" height="8" fill="rgba(79,201,182,.35)"/>
         <circle cx="111" cy="40" r="16" fill="rgba(240,189,69,.14)"/>`,
        `${name} silhouette`,
      );
  }
}

export function renderDiscoverySvg(kind: DiscoveryIconKind, name: string = kind): string {
  switch (kind) {
    case 'barque':
      return frameSvg(
        `<path d="M84 56 L132 56 L124 62 L92 62 Z" fill="#5e4028" stroke="#ead098" stroke-width="1"/>
         <line x1="108" y1="56" x2="108" y2="24" stroke="#ead098" stroke-width="1.4"/>
         <path d="M108 26 L130 46 L108 50 Z" fill="#efe6d1"/>
         <path d="M106 31 L90 48 L106 50 Z" fill="#dfd2b4"/>`,
        `${name} illustration`,
      );
    case 'whales':
      return frameSvg(
        `<path d="M54 61 Q74 44 106 50 Q122 54 134 61 Z" fill="#182f3c" stroke="#9ec9d6" stroke-width="1.1"/>
         <path d="M148 59 Q162 49 178 55 L186 45 L178 57 L190 54" fill="none" stroke="#a6dce8" stroke-width="1.6"/>
         <path d="M88 46 Q84 30 78 24 M92 46 Q96 28 102 22" fill="none" stroke="rgba(234,244,248,.7)" stroke-width="1.5" stroke-linecap="round"/>`,
        `${name} illustration`,
      );
    case 'hermitage':
      return frameSvg(
        `<path d="M32 62 L62 40 L124 38 L156 62 Z" fill="#203842" stroke="#dfc284" stroke-width="1.2"/>
         <rect x="86" y="25" width="22" height="15" fill="#e6d9bd"/>
         <polygon points="84,25 110,25 97,16" fill="#9c5c3e"/>
         <line x1="97" y1="10" x2="97" y2="16" stroke="#f3dfae" stroke-width="1.4"/>
         <line x1="94" y1="12.5" x2="100" y2="12.5" stroke="#f3dfae" stroke-width="1.2"/>`,
        `${name} illustration`,
      );
    case 'derelict':
      return frameSvg(
        `<g transform="rotate(-11 110 56)">
           <path d="M72 56 L146 56 L136 64 L82 64 Z" fill="#4f3622" stroke="#d5b884" stroke-width="1"/>
           <line x1="106" y1="56" x2="106" y2="26" stroke="#cbb082" stroke-width="1.5"/>
           <path d="M96 36 L116 32 L113 48 L95 45 Z" fill="#c7bc9e" opacity="0.65"/>
         </g>`,
        `${name} illustration`,
      );
    case 'shearwaters':
      return frameSvg(
        `<path d="M44 30 Q54 22 64 30 Q74 22 84 30" fill="none" stroke="#efe6cf" stroke-width="1.8" stroke-linecap="round"/>
         <path d="M96 22 Q108 13 120 22 Q132 13 144 22" fill="none" stroke="#f6e7be" stroke-width="2" stroke-linecap="round"/>
         <path d="M128 38 Q138 30 148 38 Q158 30 168 38" fill="none" stroke="#d5e4e8" stroke-width="1.6" stroke-linecap="round"/>
         <path d="M168 24 L198 24 M192 20 L199 24 L192 28" fill="none" stroke="#ead098" stroke-width="1.3"/>`,
        `${name} illustration`,
      );
    case 'caravel':
      return frameSvg(
        `<path d="M78 56 L140 56 L132 62 L88 62 Z" fill="#5b3922" stroke="#ead098" stroke-width="1"/>
         <line x1="98" y1="56" x2="98" y2="25" stroke="#ead098" stroke-width="1.3"/>
         <line x1="120" y1="56" x2="120" y2="29" stroke="#ead098" stroke-width="1.3"/>
         <rect x="88" y="30" width="20" height="16" fill="#efe6cf" rx="1"/>
         <path d="M100 33 L100 43 M95 38 L105 38" stroke="#9e3a2d" stroke-width="1.6"/>
         <path d="M120 31 L136 48 L120 50 Z" fill="#e5d7b8"/>`,
        `${name} illustration`,
      );
  }
}

// Rough Portolan chart projection bounds (Bay of Biscay + Galicia)
const CHART_MIN_LON = -11.5;
const CHART_MAX_LON = -1.2;
const CHART_MIN_LAT = 41.0;
const CHART_MAX_LAT = 46.2;
const CHART_W = 300;
const CHART_H = 178;

function chartProject(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon - CHART_MIN_LON) / (CHART_MAX_LON - CHART_MIN_LON)) * (CHART_W - 24) + 12;
  const y = ((CHART_MAX_LAT - lat) / (CHART_MAX_LAT - CHART_MIN_LAT)) * (CHART_H - 24) + 12;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

// Intentionally stylized rough 16th-century hand-drawn Iberian / French shoreline polyline.
const ROUGH_COAST: readonly [number, number][] = [
  [46.2, -1.6], [45.6, -1.25], [44.6, -1.28], [43.5, -1.55], [43.35, -2.2],
  [43.42, -2.95], [43.46, -3.8], [43.4, -4.8], [43.62, -5.85], [43.56, -6.9],
  [43.78, -7.7], [43.38, -8.4], [42.9, -9.28], [42.3, -8.92], [41.5, -8.82],
  [41.0, -8.72],
];

/**
 * Hand-drawn rough Portolan chart SVG. Only plots player-known data:
 * approximate dead-reckoning track, wind direction, sighted landmarks, and
 * uncovered discoveries. Never leaks unsighted landmarks or the goal!
 */
export function renderRoughChartSvg(snapshot: NoMarkersPublicSnapshot): string {
  const coastPts = ROUGH_COAST.map(([lat, lon]) => {
    const p = chartProject(lat, lon);
    return `${p.x},${p.y}`;
  }).join(' ');
  const landPoly = `${coastPts} ${CHART_W - 10},${CHART_H - 10} ${chartProject(41.0, -1.2).x},${CHART_H - 10} ${CHART_W - 10},12`;

  const trackPts = snapshot.roughTrack
    .map((pos) => {
      const p = chartProject(pos.lat, pos.lon);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  const shipPt = chartProject(snapshot.shipPosition.lat, snapshot.shipPosition.lon);
  const windMag = Math.hypot(snapshot.wind.x, snapshot.wind.y);
  const windBearing = (Math.atan2(snapshot.wind.x, snapshot.wind.y) * 180 / Math.PI + 360) % 360;
  const windRad = windBearing * Math.PI / 180;
  const wx2 = (44 + Math.sin(windRad) * 14).toFixed(1);
  const wy2 = (40 - Math.cos(windRad) * 14).toFixed(1);

  const landmarkMarks = snapshot.sightedLandmarks.map((lm) => {
    const p = chartProject(lm.position.lat, lm.position.lon);
    const fill = lm.isGoal ? '#3f9d8c' : '#9c4e24';
    const shortName = lm.name.replace('Cape ', '').replace('Horn of ', '').replace('Needles of ', '').replace('Prow of ', '').split(' ')[0];
    return `<g>
      <circle cx="${p.x}" cy="${p.y}" r="${lm.isGoal ? 4.5 : 3.2}" fill="${fill}" stroke="#2f2113" stroke-width="0.9"/>
      <text x="${p.x + 5}" y="${p.y - 4}" font-size="7.5" font-family="Georgia,serif" fill="#2c1d10" font-weight="700">${shortName}</text>
    </g>`;
  }).join('');

  const discoveryMarks = snapshot.discoveries.map((d) => {
    const p = chartProject(d.position.lat, d.position.lon);
    return `<g>
      <path d="M${p.x} ${p.y - 4} L${p.x + 3.5} ${p.y} L${p.x} ${p.y + 4} L${p.x - 3.5} ${p.y} Z" fill="#c98b2c" stroke="#2c1d10" stroke-width="0.7"/>
      <title>${d.name}</title>
    </g>`;
  }).join('');

  return `<svg viewBox="0 0 ${CHART_W} ${CHART_H}" role="img" aria-label="Rough Portolan chart of player-known track, wind, and sighted landmarks" class="nm-rough-chart-svg" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="nm-vellum" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e8d8b5"/>
        <stop offset="100%" stop-color="#d2ba88"/>
      </linearGradient>
    </defs>
    <rect x="1" y="1" width="${CHART_W - 2}" height="${CHART_H - 2}" rx="8" fill="url(#nm-vellum)" stroke="#6c5132" stroke-width="1.5"/>
    <g stroke="rgba(108,81,50,.18)" stroke-width="0.7" fill="none">
      <line x1="12" y1="88" x2="${CHART_W - 12}" y2="88"/>
      <line x1="150" y1="12" x2="150" y2="${CHART_H - 12}"/>
      <line x1="44" y1="40" x2="256" y2="146"/>
      <line x1="44" y1="138" x2="256" y2="32"/>
      <line x1="12" y1="128" x2="${CHART_W - 12}" y2="54"/>
    </g>
    <polygon points="${landPoly}" fill="rgba(128,99,61,.26)"/>
    <polyline points="${coastPts}" fill="none" stroke="#4f3720" stroke-width="1.6" stroke-linejoin="round" stroke-dasharray="3 1.2"/>
    <text x="155" y="42" font-size="8.5" font-style="italic" font-family="Georgia,serif" fill="rgba(60,42,24,.55)">Mare Cantabricum</text>
    <text x="166" y="128" font-size="8" font-family="Georgia,serif" fill="rgba(60,42,24,.58)">Iberia (rough)</text>
    <text x="16" y="138" font-size="7.2" font-style="italic" font-family="Georgia,serif" fill="rgba(60,42,24,.58)">Open Atlantic</text>
    <g>
      <circle cx="44" cy="40" r="19" fill="rgba(232,216,181,.72)" stroke="#5c4227" stroke-width="0.9"/>
      <line x1="44" y1="22" x2="44" y2="58" stroke="rgba(92,66,39,.4)" stroke-width="0.7"/>
      <line x1="26" y1="40" x2="62" y2="40" stroke="rgba(92,66,39,.4)" stroke-width="0.7"/>
      <text x="44" y="20" text-anchor="middle" font-size="6.5" font-weight="700" font-family="Georgia,serif" fill="#4e3620">N</text>
      <line x1="44" y1="40" x2="${wx2}" y2="${wy2}" stroke="#1c5a74" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${wx2}" cy="${wy2}" r="1.8" fill="#1c5a74"/>
      <text x="44" y="67" text-anchor="middle" font-size="6.5" font-family="system-ui,sans-serif" fill="#1c5a74" font-weight="700">${windMag.toFixed(0)} kn ${compassPoint(windBearing)}</text>
    </g>
    ${snapshot.roughTrack.length > 1 ? `<polyline points="${trackPts}" fill="none" stroke="#8a3d1f" stroke-width="1.6" stroke-dasharray="4 2.5" stroke-linecap="round"/>` : ''}
    ${discoveryMarks}
    ${landmarkMarks}
    <g transform="translate(${shipPt.x} ${shipPt.y}) rotate(${snapshot.shipHeadingDeg})">
      <path d="M0 -6 L4 5 L0 2.5 L-4 5 Z" fill="#17242c" stroke="#f7f0df" stroke-width="1"/>
    </g>
    <text x="${CHART_W - 14}" y="${CHART_H - 12}" text-anchor="end" font-size="6.5" font-style="italic" font-family="Georgia,serif" fill="rgba(60,42,24,.65)">No destination mark · drawn from log</text>
  </svg>`;
}
