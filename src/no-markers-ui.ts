import './no-markers-ui.css';
import { missionFromUrl } from './missions';
import {
  compassPoint,
  formatSupplyBonus,
  type JournalEntry,
  type NoMarkersEvent,
  type NoMarkersPublicSnapshot,
} from './no-markers-voyage';
import { renderDiscoverySvg, renderLandmarkSvg, renderRoughChartSvg } from './landmark-art';

type UpdateDetail = {
  snapshot: NoMarkersPublicSnapshot;
  events: NoMarkersEvent[];
};

const activeMission = missionFromUrl();

if (activeMission.noQuestMarkers) {
  mountNoMarkersUi();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDay(elapsedHours: number): string {
  return `Day ${(elapsedHours / 24).toFixed(1)}`;
}

function mountNoMarkersUi() {
  const shell = document.querySelector<HTMLElement>('.game-shell');
  if (!shell || document.querySelector('#rutter-drawer')) return;

  shell.classList.add('no-markers-mode');

  const cueBar = document.createElement('section');
  cueBar.className = 'nm-cue-bar';
  cueBar.setAttribute('aria-label', 'Sea cues and captain log');
  cueBar.innerHTML = `
    <div class="nm-cue-text">
      <span class="nm-cue-eyebrow" id="nm-sky-cue">Clear summer air</span>
      <strong id="nm-clue-short">Hold WNW along the green cliff; keep white peaks on the port beam.</strong>
    </div>
    <button type="button" id="rutter-drawer-toggle" class="nm-toggle-btn" aria-expanded="false" aria-controls="rutter-drawer">
      <span class="nm-toggle-label">Log &amp; Chart</span>
      <span id="nm-unread-badge" class="nm-badge" hidden>0</span>
    </button>
  `;
  shell.append(cueBar);

  const drawer = document.createElement('aside');
  drawer.id = 'rutter-drawer';
  drawer.className = 'nm-drawer';
  drawer.setAttribute('aria-label', 'Captain log and rough Portolan chart');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `
    <header class="nm-drawer-header">
      <div class="nm-tabs" role="tablist">
        <button type="button" role="tab" id="nm-tab-log" class="nm-tab active" aria-selected="true" data-tab="log">Captain’s Log</button>
        <button type="button" role="tab" id="nm-tab-chart" class="nm-tab" aria-selected="false" data-tab="chart">Rough Chart</button>
      </div>
      <button type="button" id="nm-drawer-close" class="nm-close" aria-label="Close captain log">×</button>
    </header>
    <div class="nm-drawer-body">
      <section id="nm-panel-log" class="nm-panel active" role="tabpanel" aria-labelledby="nm-tab-log"></section>
      <section id="nm-panel-chart" class="nm-panel" role="tabpanel" aria-labelledby="nm-tab-chart"></section>
    </div>
  `;
  shell.append(drawer);

  const card = document.createElement('div');
  card.id = 'horizon-sighting-card';
  card.className = 'nm-sighting-card';
  card.setAttribute('role', 'status');
  card.setAttribute('aria-live', 'polite');
  card.innerHTML = '';
  shell.append(card);

  const toggleBtn = cueBar.querySelector<HTMLButtonElement>('#rutter-drawer-toggle')!;
  const badgeEl = cueBar.querySelector<HTMLElement>('#nm-unread-badge')!;
  const skyCueEl = cueBar.querySelector<HTMLElement>('#nm-sky-cue')!;
  const shortClueEl = cueBar.querySelector<HTMLElement>('#nm-clue-short')!;
  const logPanel = drawer.querySelector<HTMLElement>('#nm-panel-log')!;
  const chartPanel = drawer.querySelector<HTMLElement>('#nm-panel-chart')!;
  const closeBtn = drawer.querySelector<HTMLButtonElement>('#nm-drawer-close')!;
  const tabButtons = [...drawer.querySelectorAll<HTMLButtonElement>('.nm-tab')];

  let latestSnapshot: NoMarkersPublicSnapshot | null = null;
  let drawerOpen = false;
  let activeTab: 'log' | 'chart' = 'log';
  let unread = 0;
  let cardTimer = 0;
  let lastRenderAt = 0;

  function setUnread(next: number) {
    unread = next;
    badgeEl.hidden = unread <= 0;
    badgeEl.textContent = String(unread);
  }

  function setTab(tab: 'log' | 'chart') {
    activeTab = tab;
    tabButtons.forEach((btn) => {
      const isMatch = btn.dataset.tab === tab;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    logPanel.classList.toggle('active', tab === 'log');
    chartPanel.classList.toggle('active', tab === 'chart');
    renderDrawer();
  }

  function setDrawerOpen(open: boolean) {
    drawerOpen = open;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.classList.toggle('active', open);
    if (open) {
      setUnread(0);
      renderDrawer();
    }
  }

  function renderJournalEntry(entry: JournalEntry): string {
    const badgeClass = entry.kind === 'discovery'
      ? 'nm-entry-discovery'
      : entry.kind === 'landmark'
        ? 'nm-entry-landmark'
        : entry.kind === 'arrival'
          ? 'nm-entry-arrival'
          : 'nm-entry-clue';
    const art = entry.silhouetteKind
      ? `<div class="nm-entry-art">${renderLandmarkSvg(entry.silhouetteKind, entry.title)}</div>`
      : entry.iconKind
        ? `<div class="nm-entry-art">${renderDiscoverySvg(entry.iconKind, entry.title)}</div>`
        : '';
    const supply = entry.supplyDelta ? formatSupplyBonus(entry.supplyDelta) : '';
    const supplyHtml = supply ? `<span class="nm-supply-pill">${escapeHtml(supply)}</span>` : '';
    const cueHtml = entry.cue ? `<p class="nm-entry-cue">${escapeHtml(entry.cue)}</p>` : '';
    return `<article class="nm-entry ${badgeClass}">
      <div class="nm-entry-head">
        <strong>${escapeHtml(entry.title)}</strong>
        <small>${formatDay(entry.elapsedHours)}</small>
      </div>
      ${art}
      <p>${escapeHtml(entry.body)}</p>
      ${supplyHtml}
      ${cueHtml}
    </article>`;
  }

  function renderDrawer() {
    if (!latestSnapshot) return;
    const snap = latestSnapshot;

    if (activeTab === 'log') {
      const sightedGallery = snap.sightedLandmarks.length
        ? `<div class="nm-gallery">${snap.sightedLandmarks
            .map((lm) => `<figure class="nm-gallery-card">
              ${renderLandmarkSvg(lm.silhouetteKind, lm.name)}
              <figcaption><strong>${escapeHtml(lm.name)}</strong><span>${compassPoint(lm.bearingDeg)} · ~${Math.round(lm.distanceNm)} nm</span></figcaption>
            </figure>`)
            .join('')}</div>`
        : `<p class="nm-muted">No landmarks sighted yet. Hold west-northwest and watch the horizon.</p>`;

      const entriesReversed = [...snap.journal].reverse().map(renderJournalEntry).join('');

      logPanel.innerHTML = `
        <section class="nm-active-clue">
          <div class="nm-active-clue-top">
            <span class="nm-eyebrow">Active rutter</span>
            <span class="nm-counters">${snap.sightedLandmarks.length}/${snap.totalLandmarks} sights · ${snap.discoveries.length}/${snap.totalDiscoveries} finds</span>
          </div>
          <h3>${escapeHtml(snap.activeClue.title)}</h3>
          <p>${escapeHtml(snap.activeClue.prose)}</p>
          <p class="nm-wind-note">${escapeHtml(snap.activeClue.windAdvice)}</p>
        </section>
        <section class="nm-section">
          <h4>Sighted landmarks</h4>
          ${sightedGallery}
        </section>
        <section class="nm-section">
          <h4>Journal</h4>
          <div class="nm-journal">${entriesReversed}</div>
        </section>
      `;
    } else {
      const windKn = Math.hypot(snap.wind.x, snap.wind.y);
      const windBearing = (Math.atan2(snap.wind.x, snap.wind.y) * 180 / Math.PI + 360) % 360;
      const curKn = Math.hypot(snap.current.x, snap.current.y);
      chartPanel.innerHTML = `
        <div class="nm-chart-wrap">${renderRoughChartSvg(snap)}</div>
        <div class="nm-chart-stats">
          <span><strong>Visibility:</strong> ${escapeHtml(snap.visibilityLabel)} (${Math.round(snap.visibilityFactor * 100)}%)</span>
          <span><strong>Wind:</strong> ${windKn.toFixed(1)} kn → ${compassPoint(windBearing)}</span>
          <span><strong>Current:</strong> ${curKn.toFixed(2)} kn</span>
        </div>
        <div class="nm-chart-legend">
          <span><i class="nm-dot nm-dot-ship"></i> Ship</span>
          <span><i class="nm-dot nm-dot-lm"></i> Sighted</span>
          <span><i class="nm-dot nm-dot-disc"></i> Discovery</span>
          <span><i class="nm-dash"></i> Logged wake</span>
        </div>
        <p class="nm-chart-note">Rough Portolan sketch drawn strictly from your wake, compass, and sighted landmarks. The Twin Isles never appear until seen with your own eyes.</p>
      `;
    }
  }

  function showEventCard(event: NoMarkersEvent) {
    if (event.kind === 'arrival') return;
    let html = '';
    if (event.kind === 'landmark') {
      const lm = event.landmark;
      const clueNotice = event.unlockedClue
        ? `<p class="nm-card-clue">New rutter leaf: <strong>${escapeHtml(event.unlockedClue.title)}</strong></p>`
        : '';
      html = `
        <button type="button" class="nm-card-dismiss" aria-label="Dismiss sighting">×</button>
        <div class="nm-card-art">${renderLandmarkSvg(lm.silhouetteKind, lm.name)}</div>
        <div class="nm-card-copy">
          <span class="nm-eyebrow">${lm.isGoal ? 'Sanctuary sighted!' : 'Landmark sighted'} · ${compassPoint(lm.bearingDeg)} (~${Math.round(lm.distanceNm)} nm)</span>
          <strong>${escapeHtml(lm.name)}</strong>
          <p>${escapeHtml(lm.description)}</p>
          ${clueNotice}
        </div>
      `;
    } else {
      const disc = event.discovery;
      const bonus = formatSupplyBonus(disc.supplyDelta);
      html = `
        <button type="button" class="nm-card-dismiss" aria-label="Dismiss discovery">×</button>
        <div class="nm-card-art">${renderDiscoverySvg(disc.iconKind, disc.name)}</div>
        <div class="nm-card-copy">
          <span class="nm-eyebrow nm-eyebrow-gold">Off-course discovery</span>
          <strong>${escapeHtml(disc.name)}</strong>
          <p>${escapeHtml(disc.journalNote)}</p>
          ${bonus ? `<span class="nm-supply-pill">${escapeHtml(bonus)}</span>` : ''}
          <p class="nm-card-clue">${escapeHtml(disc.recoveryCue)}</p>
        </div>
      `;
    }

    card.innerHTML = html;
    card.classList.add('show');
    card.querySelector('.nm-card-dismiss')?.addEventListener('click', (e) => {
      e.stopPropagation();
      card.classList.remove('show');
    });
    clearTimeout(cardTimer);
    cardTimer = window.setTimeout(() => card.classList.remove('show'), 7000);
  }

  toggleBtn.addEventListener('click', () => setDrawerOpen(!drawerOpen));
  closeBtn.addEventListener('click', () => setDrawerOpen(false));
  tabButtons.forEach((btn) => btn.addEventListener('click', () => setTab(btn.dataset.tab as 'log' | 'chart')));
  card.addEventListener('click', () => {
    card.classList.remove('show');
    setTab('log');
    setDrawerOpen(true);
  });

  window.addEventListener('elcano:open-rutter-drawer', (event) => {
    const detail = (event as CustomEvent<{ open?: boolean; tab?: 'log' | 'chart' }>).detail;
    if (detail?.tab) setTab(detail.tab);
    setDrawerOpen(detail?.open !== false);
  });

  window.addEventListener('elcano:mission-reset', () => {
    setUnread(0);
    card.classList.remove('show');
  });

  window.addEventListener('elcano:no-markers-update', (event) => {
    const detail = (event as CustomEvent<UpdateDetail>).detail;
    if (!detail) return;
    latestSnapshot = detail.snapshot;

    const visLabel = `${detail.snapshot.visibilityLabel} · ${detail.snapshot.skyCue}`;
    if (skyCueEl.textContent !== visLabel) skyCueEl.textContent = visLabel;
    if (shortClueEl.textContent !== detail.snapshot.activeClue.summary) {
      shortClueEl.textContent = detail.snapshot.activeClue.summary;
    }

    const notableEvents = detail.events.filter((ev) => ev.kind === 'landmark' || ev.kind === 'discovery');
    if (notableEvents.length > 0) {
      if (!drawerOpen) setUnread(unread + notableEvents.length);
      showEventCard(notableEvents[notableEvents.length - 1]);
      renderDrawer();
      lastRenderAt = performance.now();
      return;
    }

    const now = performance.now();
    if (drawerOpen && now - lastRenderAt > 600) {
      renderDrawer();
      lastRenderAt = now;
    }
  });
}
