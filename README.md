# 🏖️ Brückentage — Urlaubs-Optimierer

**Finde die besten Brückentage für jedes deutsche Bundesland.**

Minimale Urlaubstage → maximale freie Zeit. Wähle dein Bundesland + Jahr, sieh alle Feiertage auf einen Blick, und lass dir die effizientesten Brückentage berechnen.

## Features

- **Alle 16 Bundesländer** — korrekte, bundeslandspezifische Feiertage
- **Jahre 2026–2028** — vorausschauend planen
- **Jahreskalender** — 12 Monate auf einen Blick mit Feiertagen + Brückentagen
- **Brückentag-Detektor** — findet automatisch die besten Brückentage, sortiert nach Effizienz
- **Urlaubs-Optimierer** — gib deine Urlaubstage ein → bekomme den optimalen Plan
- **Dark Retro Design** — mobil-first, monospace, warme Farben
- **Share per Link** — URL-Hash (#NI/2027) speichert Bundesland + Jahr

## Verwendung

```
Open in browser → Bundesland wählen → fertig
```

Oder URL direkt: `brueckentage.de/#BY/2027`

## Funktionsweise

Die App ruft Feiertage von der kostenlosen API [feiertage-api.de](https://feiertage-api.de) ab. Die API wird nur einmal pro Jahr geladen und im Browser gecacht (localStorage). Alle Berechnungen laufen clientseitig — kein Backend, keine Cookies.

Der **Brückentag-Detektor** scannt jeden Werktag des Jahres und prüft, ob ein Tag frei (Feiertag/Wochenende) ist. Wenn das Nehmen eines Urlaubstages eine freie Periode verbindet, wird er als Brückentag erkannt und mit einer Effizienz bewertet.

Der **Urlaubs-Optimierer** wählt die besten nicht-überlappenden Brückentage aus, um bei einer gegebenen Anzahl Urlaubstage die maximale freie Zeit zu erreichen.

## Deployment

```bash
vercel --prod
```

Oder einfach das `index.html` auf jeden statischen Host schieben.

## Datenquellen

- Feiertage: [feiertage-api.de](https://feiertage-api.de) (Open Data)

## Lizenz

MIT
