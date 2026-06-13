// ============================================================================
// Entry point — initializes app, binds events, orchestrates rendering
// ============================================================================

import './styles/main.css';
import { STATE_NAMES } from './lib/utils.js';
import { ensureHolidays, holidaySet } from './lib/api.js';
import { findBridgeOpportunities } from './lib/bridges.js';
import { optimize } from './lib/optimizer.js';
import { renderCalendar } from './components/calendar.js';
import { renderBridgeList } from './components/bridgeList.js';
import { renderOptimizerResult } from './components/optimizerView.js';

// ---- State ----
const $ = id => document.getElementById(id);

const stateSelect = $('stateSelect');
const yearSelect = $('yearSelect');
const statusBar = $('statusBar');
const legend = $('legend');
const calendar = $('calendar');
const bridgeListEl = $('bridgeList');
const optimizerSection = $('optimizerSection');
const optimizerResult = $('optimizerResult');
const vacationInput = $('vacationDays');
const optimizeBtn = $('optimizeBtn');
const themeToggle = $('themeToggle');

// ---- Theme ----
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('brueckentage_theme', theme); } catch (_) {}
}

// Default to light, respect saved preference
const savedTheme = (() => {
  try { return localStorage.getItem('brueckentage_theme'); } catch (_) {}
})();
setTheme(savedTheme === 'dark' ? 'dark' : 'light');

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  setTheme(current === 'light' ? 'dark' : 'light');
});

let currentState = 'NI';
let currentYear = 2027;
let bridgeData = {}; // { year: { state: [opportunities] } }

// ---- Parse URL hash ----
function parseHash() {
  const hash = window.location.hash.replace('#', '');
  if (!hash) return null;
  const parts = hash.split('/');
  if (parts.length === 2 && STATE_NAMES[parts[0]]) {
    const y = parseInt(parts[1]);
    if (y >= 2026 && y <= 2028) return { state: parts[0], year: y };
  }
  return null;
}

// ---- Core render ----
async function render(year, state) {
  // Guard: if another render started while we were awaiting, bail
  if (state !== currentState || year !== currentYear) return;

  statusBar.className = 'status-bar';
  statusBar.textContent = 'Feiertage werden geladen …';

  const ok = await ensureHolidays(year);
  if (state !== currentState || year !== currentYear) return;

  if (!ok) {
    statusBar.className = 'status-bar error';
    statusBar.textContent = 'Feiertage konnten nicht geladen werden. Seite neu laden?';
    return;
  }

  // Compute bridge opportunities
  if (!bridgeData[year]) bridgeData[year] = {};
  bridgeData[year][state] = findBridgeOpportunities(year, state);

  // Update hash
  window.location.hash = `${state}/${year}`;

  // Status
  const hCount = holidaySet[year]?.[state]?.size || 0;
  statusBar.textContent = `${STATE_NAMES[state]} ${year} — ${hCount} Feiertage`;
  legend.style.display = 'flex';

  // Build bridge day set for calendar
  const opps = bridgeData[year][state];
  const bridgeDaySet = new Set();
  opps.forEach(o => o.vacationDays.forEach(d => bridgeDaySet.add(d)));

  // Render calendar
  calendar.innerHTML = renderCalendar(year, state, bridgeDaySet);

  // Render bridge list
  bridgeListEl.innerHTML = renderBridgeList(opps);

  // Render optimizer
  optimizerSection.style.display = 'block';
  const days = parseInt(vacationInput.value) || 10;
  const plan = optimize(opps, days);
  optimizerResult.innerHTML = renderOptimizerResult(plan, days);
}

function runOptimizer() {
  const days = parseInt(vacationInput.value) || 10;
  const opps = bridgeData[currentYear]?.[currentState];
  if (!opps) return;
  const plan = optimize(opps, days);
  optimizerResult.innerHTML = renderOptimizerResult(plan, days);
}

// ---- Events ----
stateSelect.addEventListener('change', () => {
  currentState = stateSelect.value;
  render(currentYear, currentState);
});

yearSelect.addEventListener('change', () => {
  currentYear = parseInt(yearSelect.value);
  render(currentYear, currentState);
});

optimizeBtn.addEventListener('click', runOptimizer);
vacationInput.addEventListener('keydown', e => { if (e.key === 'Enter') runOptimizer(); });

// ---- Init ----
const fromHash = parseHash();
if (fromHash) {
  currentState = fromHash.state;
  currentYear = fromHash.year;
}
stateSelect.value = currentState;
yearSelect.value = String(currentYear);

render(currentYear, currentState);
