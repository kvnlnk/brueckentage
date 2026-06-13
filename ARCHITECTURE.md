# Brückentage — Architecture

## Overview

Single-page web application for optimizing vacation days using German public holidays. Pure client-side JavaScript, no build step, no backend.

## Tech Stack

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Language | Vanilla JS (ES2020+) | Zero dependencies, no build step |
| Styling | Custom CSS with custom properties | Dark retro theme, mobile-first |
| Hosting | Static (Vercel, Netlify, GitHub Pages) | No server needed |
| Data | feiertage-api.de (free, no key) | CORS open, JSON format, all states |
| Cache | localStorage | Offline resilience after first load |
| Router | URL hash fragments | Shareable state (#NI/2027) |

## Data Flow

```
User selects state + year
       ↓
fetchHolidays(year) ───→ feiertage-api.de
       ↓
Holiday data cached in localStorage
       ↓
buildHolidaySet(year, state) → Set of "YYYY-MM-DD" strings
       ↓
findBridgeOpportunities(year, state) → Array of {bridge day, free days, efficiency}
       ↓
renderCalendar(year, state)         → Month grids in DOM
renderBridgeList(year, state)       → Sorted bridge day cards
optimizeVacation(year, state, days) → Best non-overlapping plan
       ↓
User sees calendar + bridges + optimizer results
```

## Key Algorithms

### Brückentag Detection

For every workday (not weekend, not holiday):

1. Count consecutive free days to the LEFT (weekends + holidays)
2. Count consecutive free days to the RIGHT
3. If either > 0, taking this day off creates a continuous free block
4. Efficiency = total_free_days / 1 (single day)
5. Also detect 2-day bridges where adjacent workdays connect two free periods

Time complexity: O(365 × avg_free_run) — negligible

### Vacation Optimizer (Greedy)

Given N vacation days:

1. Sort all bridge opportunities by efficiency descending
2. Greedily pick the best non-overlapping opportunities
3. Skip if vacation days would overlap with already selected ones
4. Stop when we've used all available vacation days

This is not perfectly optimal (knapsack is NP-hard) but produces excellent results for real-world bridge day patterns and runs in O(n log n).

## State Management

State is derived from three sources:
1. **URL hash** (`#NI/2027`) — initial load, sharing
2. **Select elements** — user interaction
3. **localStorage** — holiday cache

No global mutable state beyond the caches. Each render() call completely regenerates the DOM.

## Folder Structure

```
brueckentage/
├── index.html       ← Single file: HTML + CSS + JS
├── vercel.json      ← Vercel deployment config
├── .gitignore
├── README.md
└── ARCHITECTURE.md  ← This file
```

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| Single HTML file | Vercel deploy with 0 config, no build step |
| No framework | < 500 LOC of logic, no need for React overhead |
| Dark retro theme | Matches user's existing design language |
| Monospace hero | "Brückentage" as a brand statement |
| Greedy optimizer | Good enough for bridge day patterns, much simpler than DP |
| URL hash routing | Shareable without a real router, works with static hosting |
| localStorage cache | API calls are slow (Germany→server), cache saves 1-2s per load |

## Deferred / Changed

- **iCal export**: Would be nice but requires library or generator code. Cut for scope.
- **Mobile app**: PWA manifest + service worker for offline use. Cut for scope.
- **Map-based state selection**: SVG map of Germany. Cut for scope, dropdown is simpler.
- **Sachsen/Fronleichnam local exceptions**: The API returns Fronleichnam for SN/TH but it's only valid in specific districts. The tool currently shows it as a full-state holiday. Too complex to model per-district exceptions in an MVP.
