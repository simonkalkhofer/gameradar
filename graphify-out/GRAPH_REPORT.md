# Graph Report - GameRadar  (2026-11-16)

## Corpus Check
- 41 files · ~9,128 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 353 nodes · 417 edges · 31 communities (27 shown, 4 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Backend-Abhaengigkeiten (API)
- Frontend-Abhaengigkeiten (Web)
- Lint- und Format-Werkzeuge
- Shared-Paket Abhaengigkeiten
- API TypeScript-Konfiguration
- Projektregeln und Einstieg
- Shared-Build-Skripte
- Shared-Build (ESM) Konfiguration
- Web TypeScript-Konfiguration
- Ranking-Entscheidungen (Plan)
- Basis TypeScript-Konfiguration
- Produktrahmen und Architektur (SRS)
- Shared-Build (CJS) Konfiguration
- Health-Check und App-Code
- Einstufung und Level-Regeln
- Shared TypeScript-Konfiguration
- Root-Skripte
- Web-Skripte
- NestJS CLI-Konfiguration
- Ergebnisbestaetigung und Manipulationsschutz
- Spielzeiten und Ortsdetails
- exFAT-Installations-Shim
- E2E-Paket
- Prettier-Konfiguration
- API Build-Konfiguration
- Testplan und Phasen
- Einladung und Chat
- Zustimmung der Eltern
- Spielort-Import

## God Nodes (most connected - your core abstractions)
1. `docs/PLAN.md (Umsetzungsplan)` - 22 edges
2. `CLAUDE.md (Projektregeln)` - 14 edges
3. `compilerOptions` - 13 edges
4. `SRS GameRadar v0.04` - 12 edges
5. `compilerOptions` - 11 edges
6. `scripts` - 10 edges
7. `compilerOptions` - 9 edges
8. `compilerOptions` - 8 edges
9. `scripts` - 7 edges
10. `scripts` - 7 edges

## Surprising Connections (you probably didn't know these)
- `CLAUDE.md (Projektregeln)` --conceptually_related_to--> `MapLibre mit PMTiles (OSM-Kacheln)`  [INFERRED]
  CLAUDE.md → docs/srs/SRS_GameRadar_v0.04.txt
- `CLAUDE.md (Projektregeln)` --references--> `docs/PLAN.md (Umsetzungsplan)`  [EXTRACTED]
  CLAUDE.md → docs/PLAN.md
- `CLAUDE.md (Projektregeln)` --references--> `exFAT-Laufwerk G: ohne Symlinks`  [EXTRACTED]
  CLAUDE.md → docs/PLAN.md
- `CLAUDE.md (Projektregeln)` --conceptually_related_to--> `NestJS 12 ist ESM-only`  [INFERRED]
  CLAUDE.md → docs/PLAN.md
- `CLAUDE.md (Projektregeln)` --references--> `SRS GameRadar v0.04`  [EXTRACTED]
  CLAUDE.md → docs/srs/SRS_GameRadar_v0.04.txt

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Ranking-System (Einstufung, Hoch-/Herabstufung, ELO)** — docs_srs_ranking_levels, docs_srs_fa_18_einstufung, docs_srs_fa_19_hoch_herabstufung, docs_srs_fa_20_schach_elo, docs_plan_e1, docs_plan_e2, docs_plan_e13 [INFERRED 0.85]
- **Spielergebnis-Ablauf (Eintragen, Bestaetigen, Strittig)** — docs_srs_fa_17_ergebnis_bestaetigen, docs_plan_e6, docs_srs_ts_06, docs_srs_ts_07 [INFERRED 0.85]

## Communities (31 total, 4 thin omitted)

### Community 0 - "Backend-Abhaengigkeiten (API)"
Cohesion: 0.06
Nodes (37): dependencies, @gameradar/shared@*, @nestjs/common@^12.5.0, @nestjs/config@^12.1.1, @nestjs/core@^12.5.0, @nestjs/platform-express@^12.5.0, reflect-metadata@^0.2.2, rxjs@^7.8.2 (+29 more)

### Community 1 - "Frontend-Abhaengigkeiten (Web)"
Cohesion: 0.07
Nodes (36): dependencies, @gameradar/shared@*, react@^19.3.1, react-dom@^19.3.1, description, devDependencies, jsdom@^31.0.1, tailwindcss@^4.3.5 (+28 more)

### Community 2 - "Lint- und Format-Werkzeuge"
Cohesion: 0.08
Nodes (31): description, devDependencies, eslint@^10.15.0, eslint-config-prettier@^10.1.8, @eslint/js@^10.0.1, prettier@^3.10.1, typescript@~6.0.3, typescript-eslint@^8.72.2 (+23 more)

### Community 3 - "Shared-Paket Abhaengigkeiten"
Cohesion: 0.09
Nodes (22): dependencies, zod@^4.6.7, description, devDependencies, vitest@^5.1.0, exports, ./package.json, files (+14 more)

### Community 4 - "API TypeScript-Konfiguration"
Cohesion: 0.12
Nodes (16): compilerOptions, declaration, emitDecoratorMetadata, experimentalDecorators, incremental, isolatedModules, module, moduleResolution (+8 more)

### Community 5 - "Projektregeln und Einstieg"
Cohesion: 0.15
Nodes (11): index.html Root-Element und Modul-Einstieg main.tsx, CLAUDE.md (Projektregeln), apps/api NestJS-API, Conventional Commits, @gameradar/shared (Gemeinsame Bibliothek), Kachelquelle nur als Style-URL, npm-Workspaces Monorepo, Secrets nur in .env (+3 more)

### Community 6 - "Shared-Build-Skripte"
Cohesion: 0.17
Nodes (6): copy, root, copyInstead(), fs, path, resolveTarget()

### Community 7 - "Shared-Build (ESM) Konfiguration"
Cohesion: 0.15
Nodes (12): compilerOptions, declaration, declarationDir, module, moduleResolution, noEmit, outDir, rootDir (+4 more)

### Community 8 - "Web TypeScript-Konfiguration"
Cohesion: 0.17
Nodes (11): compilerOptions, jsx, lib, module, moduleResolution, noEmit, target, types (+3 more)

### Community 9 - "Ranking-Entscheidungen (Plan)"
Cohesion: 0.20
Nodes (6): docs/PLAN.md (Umsetzungsplan), FA-10 Warteliste einsehen, FA-20 Schach-ELO, TS-09a Schach-ELO Berechnung, npm run install:exfat (exFAT-Installation), npm run dev (Web 5173, API 3000)

### Community 10 - "Basis TypeScript-Konfiguration"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, lib, noFallthroughCasesInSwitch, noImplicitOverride, resolveJsonModule (+3 more)

### Community 11 - "Produktrahmen und Architektur (SRS)"
Cohesion: 0.20
Nodes (8): SRS GameRadar v0.04, Benutzerrollen Gast, Registriert, Event-Ersteller, Admin, FA-22 Benachrichtigungen, MapLibre mit PMTiles (OSM-Kacheln), PostgreSQL mit PostGIS, Season Pass (Kann-Kriterium), TS-10 Frisbee-Event mit Push, Web Push (VAPID)

### Community 12 - "Shared-Build (CJS) Konfiguration"
Cohesion: 0.18
Nodes (10): compilerOptions, module, moduleResolution, noEmit, outDir, rootDir, sourceMap, exclude (+2 more)

### Community 13 - "Health-Check und App-Code"
Cohesion: 0.33
Nodes (3): HealthResponse, App(), APP_NAME

### Community 14 - "Einstufung und Level-Regeln"
Cohesion: 0.28
Nodes (5): FA-18 Einstufung, FA-19 Hoch- und Herabstufung, Ranking: 4 Stufen x 10 Levels, TS-08 Einstufungsanfrage mit Begruendung, TS-09 Level-Grenzen bei Stufenwechsel

### Community 15 - "Shared TypeScript-Konfiguration"
Cohesion: 0.25
Nodes (7): compilerOptions, module, moduleResolution, noEmit, extends, include, ../../tsconfig.base.json

### Community 16 - "Root-Skripte"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 17 - "Web-Skripte"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, preview, test, typecheck

### Community 18 - "NestJS CLI-Konfiguration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 19 - "Ergebnisbestaetigung und Manipulationsschutz"
Cohesion: 0.33
Nodes (4): FA-17 Ergebnis bestaetigen, Manipulationsschutz Ranking, TS-06 Ergebnis bestaetigen, TS-07 Strittiges Ergebnis

### Community 20 - "Spielzeiten und Ortsdetails"
Cohesion: 0.33
Nodes (5): FA-05 Ortsdetailansicht, FA-06 Spielzeit ankuendigen, TS-02 Basketballplatz finden, TS-11 Spielzeit in der Vergangenheit abgelehnt, Testszenarien TS-01 bis TS-11

### Community 21 - "exFAT-Installations-Shim"
Cohesion: 0.33
Nodes (3): args, result, shim

### Community 22 - "E2E-Paket"
Cohesion: 0.40
Nodes (4): description, name, private, version

### Community 23 - "Prettier-Konfiguration"
Cohesion: 0.40
Nodes (4): endOfLine, printWidth, singleQuote, trailingComma

### Community 24 - "API Build-Konfiguration"
Cohesion: 0.50
Nodes (3): exclude, extends, ./tsconfig.json

### Community 25 - "Testplan und Phasen"
Cohesion: 0.50
Nodes (3): TS-01 bis TS-11 als Tests, Phasenplan 0.1 bis 10.5 mit Modellzuordnung, Playwright E2E-Workspace (Platzhalter)

### Community 26 - "Einladung und Chat"
Cohesion: 0.50
Nodes (4): FA-11 Einladen, FA-12 Einladung beantworten, FA-13 Chat, TS-05 Warteliste, Einladung und Chat

## Knowledge Gaps
- **22 isolated node(s):** `./tsconfig.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `./tsconfig.json`, `./tsconfig.json` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 171 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@nestjs/common` connect `Backend-Abhaengigkeiten (API)` to `Health-Check und App-Code`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `CLAUDE.md (Projektregeln)` (e.g. with `NestJS 12 ist ESM-only` and `MapLibre mit PMTiles (OSM-Kacheln)`) actually correct?**
  _`CLAUDE.md (Projektregeln)` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `./tsconfig.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Backend-Abhaengigkeiten (API)` be split into smaller, more focused modules?**
  _Cohesion score 0.06183574879227053 - nodes in this community are weakly interconnected._
- **Why does `docs/PLAN.md (Umsetzungsplan)` connect `Ranking-Entscheidungen (Plan)` to `Projektregeln und Einstieg`, `Produktrahmen und Architektur (SRS)`, `Einstufung und Level-Regeln`, `Ergebnisbestaetigung und Manipulationsschutz`, `Spielzeiten und Ortsdetails`, `Testplan und Phasen`, `Zustimmung der Eltern`, `Spielort-Import`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Frontend-Abhaengigkeiten (Web)` be split into smaller, more focused modules?**
  _Cohesion score 0.06951219512195123 - nodes in this community are weakly interconnected._
- **Should `Lint- und Format-Werkzeuge` be split into smaller, more focused modules?**
  _Cohesion score 0.07575757575757576 - nodes in this community are weakly interconnected._