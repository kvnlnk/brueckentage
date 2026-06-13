# 🏖️ brueckentage

**Finde die besten Brückentage für jedes deutsche Bundesland. Minimale Urlaubstage → maximale freie Zeit.**

---

## 🤖 Fully Vibecoded with Hermes Agent

This project was built entirely through natural language conversations with [Hermes Agent](https://hermes-agent.nousresearch.com) — an autonomous AI coding assistant. From architecture to deployment, every line of code was generated, tested, and shipped via chat prompts.

---

## ✨ Features

- **🗺️ Alle 16 Bundesländer** — Korrekte, bundeslandspezifische Feiertage inkl. regionaler Besonderheiten (Frauentag in BE/MV, Reformationstag in NI/HB/HH/NW etc.)
- **📅 Jahre 2026–2028** — Vorausschauend planen mit Daten von [feiertage-api.de](https://feiertage-api.de)
- **📆 Jahreskalender** — 12 Monate auf einen Blick mit farbigen Markierungen für Feiertage, Brückentage und Wochenenden
- **🧩 Brückentag-Detektor** — Automatische Erkennung aller Brückentage, sortiert nach Effizienz (freie Tage pro Urlaubstag)
- **⚡ Urlaubs-Optimierer** — Gib deine Urlaubstage ein → bekomme den optimalen Plan mit maximierter freier Zeit
- **🔗 Share per Link** — URL-Hash speichert Bundesland + Jahr (`#NI/2027`)
- **📱 Mobile-First** — Optimiert für Smartphone und Desktop
- **🌙 Warm Utility Design** — Fraunces Serif + Burnt Orange + Noise Texture

---

## 🛠️ Tech Stack

| Layer         | Technology    |
|---------------|---------------|
| Framework     | Vanilla JS (ES2020) |
| Bundler       | Vite 6        |
| Testing       | Vitest        |
| Design        | Warm Utility Workshop (frontend-design skill) |
| Datenquelle   | [feiertage-api.de](https://feiertage-api.de) (kein API-Key) |
| Hosting       | Vercel (Static) |

---

## 🚀 Deployment

```bash
# 1. Repo erstellen
gh repo create brueckentage --public --source=. --push

# 2. Bei Vercel deployen
vercel --prod
```

Dann live unter: `brueckentage.vercel.app`

Oder eigenes Domain: `vercel domain add brueckentage.de`

---

## 🧪 Tests

```bash
npm test
```

- **Unit tests** für den Brückentag-Detektor, Optimizer und Date-Utilities
- Testet: Brückentag-Erkennung, Effizienz-Scoring, Optimierer (greedy, Überlappungen, Edge Cases)
- Kein API-Call in Tests (eingebettete Testdaten)

---

## 📁 Project Structure

```
brueckentage/
├── index.html                     # Einstieg (HTML-Struktur)
├── package.json
├── vite.config.js
├── src/
│   ├── main.js                    # App-Einstieg + Event-Binding
│   ├── styles/main.css            # Warm Utility Workshop Theme
│   ├── lib/
│   │   ├── utils.js               # Datums-Formatierung, Konstanten
│   │   ├── api.js                 # Feiertage-API + localStorage-Cache
│   │   ├── bridges.js             # Brückentag-Erkennung (Algorithmus)
│   │   └── optimizer.js           # Urlaubs-Optimierer (Greedy)
│   └── components/
│       ├── calendar.js            # Kalender-Rendering (12 Monate)
│       ├── bridgeList.js          # Brückentag-Listen-Rendering
│       └── optimizerView.js       # Optimizer-Ergebnis-Rendering
├── tests/
│   ├── bridges.test.js
│   ├── optimizer.test.js
│   └── utils.test.js
└── README.md
```

---

## 📄 License

MIT

---

<p align="center">Made with ❤️ by <a href="https://github.com/kvnlnk">kvnlnk</a></p>
