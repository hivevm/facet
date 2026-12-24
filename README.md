# HiveVM Facet

Erstes Projekt: Button und Eingabefeld in Material 3.

## Name
**Facet** (vorgesehenes npm-Paket `@hivevm/facet`, Tag-Präfix `h5-`).

Eine Facette ist eine von mehreren Flächen desselben Körpers. So ist die Bibliothek gebaut:

- Jede Komponente hat ein Verhalten und kann darüber verschiedene Gesichter (Design-Varianten) zeigen.
- Spezifikation, Maße und Demo sind weitere Ansichten derselben Komponente.
- Der Name ist kurz, abstrakt und nicht an eine Technik oder ein Designsystem gebunden.

Hinweis: Es gibt andere Projekte namens Facet, darunter eine Web-Component-Bibliothek von Pulumi.
Der Name wird deshalb immer zusammen mit HiveVM verwendet. Eine Markenprüfung steht noch aus.

## Start
Voraussetzung: Docker oder Podman und ein Editor mit Dev-Container-Unterstützung.

1. Zip entpacken, Ordner in VS Code öffnen
2. "Reopen in Container" wählen
3. Im Terminal: `bun run dev`, dann http://localhost:3000

## Befehle
    bun run dev          # Katalog mit Demo (nach Änderungen an .md neu starten)
    bun test             # Verhalten und Spezifikation
    bun run typecheck    # TypeScript prüfen
    bun run build:demo   # eigenständige HTML-Dateien in catalog/dist
    bun run build        # JavaScript in dist/ (noch ohne .d.ts)

## Aufbau
- components/<name>/spec: behavior.json und design.json (inkl. Maße)
- components/<name>/behavior.ts: Zustand, Aktionen, Reaktionen
- components/<name>/renderers/material.ts: Darstellung mit Lit
- theme/material.css: einzige Stelle mit Farbwerten
- docs/adr: Architekturentscheidungen

## Lizenz
Apache-Lizenz 2.0, siehe LICENSE und NOTICE. Beiträge: siehe CONTRIBUTING.md.
