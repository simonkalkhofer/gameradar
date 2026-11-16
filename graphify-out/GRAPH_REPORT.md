# Graph Report - GameRadar  (2026-11-16)

## Corpus Check
- 84 files · ~26,181 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 819 nodes · 1304 edges · 56 communities (45 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Cluster RankingError
- Backend-Abhaengigkeiten (API)
- Frontend-Abhaengigkeiten (Web)
- Cluster with
- Cluster api
- Cluster vitest
- Lint- und Format-Werkzeuge
- Cluster db
- Cluster main
- Cluster tiles
- Shared-Paket Abhaengigkeiten
- Cluster uuidSchema
- API TypeScript-Konfiguration
- Cluster Clock
- Cluster isAfter
- Projektregeln und Einstieg
- Cluster publish
- Shared-Build-Skripte
- Shared-Build (ESM) Konfiguration
- Web TypeScript-Konfiguration
- Ranking-Entscheidungen (Plan)
- Cluster with 2
- Cluster VIENNA_BOUNDS
- Basis TypeScript-Konfiguration
- Produktrahmen und Architektur (SRS)
- Shared-Build (CJS) Konfiguration
- Einstufung und Level-Regeln
- Shared TypeScript-Konfiguration
- Cluster env
- Cluster steps
- NestJS CLI-Konfiguration
- Health-Check und App-Code
- Ergebnisbestaetigung und Manipulationsschutz
- Spielzeiten und Ortsdetails
- Cluster Ranking-Logik
- Cluster deploy
- Cluster zod
- exFAT-Installations-Shim
- E2E-Paket
- Prettier-Konfiguration
- API Build-Konfiguration
- Testplan und Phasen
- Einladung und Chat
- Cluster strategy
- Zustimmung der Eltern
- Spielort-Import
- Cluster concurrency
- Cluster steps 2

## God Nodes (most connected - your core abstractions)
1. `RankingError` - 27 edges
2. `docs/PLAN.md (Umsetzungsplan)` - 22 edges
3. `vitest` - 19 edges
4. `CLAUDE.md (Projektregeln)` - 14 edges
5. `compilerOptions` - 13 edges
6. `rateEloGame()` - 12 edges
7. `with` - 12 edges
8. `zod` - 12 edges
9. `api` - 12 edges
10. `SRS GameRadar v0.04` - 12 edges

## Surprising Connections (you probably didn't know these)
- `RankingError` --references--> `Fehler`  [EXTRACTED]
  packages/shared/src/domain/ranking/errors.ts → docs/ranking-logik.md
- `initialRankForTier()` --references--> `B) Level-Skala (`applyLevelVerdict`)`  [EXTRACTED]
  packages/shared/src/domain/ranking/rank.ts → docs/ranking-logik.md
- `RankingError` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/errors.ts → docs/ranking-logik.md
- `determineRatingEligibility()` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/eligibility.ts → docs/ranking-logik.md
- `rateEloGame()` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/elo.ts → docs/ranking-logik.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Spielergebnis-Ablauf (Eintragen, Bestaetigen, Strittig)** — docs_srs_fa_17_ergebnis_bestaetigen, docs_plan_e6, docs_srs_ts_06, docs_srs_ts_07 [INFERRED 0.85]
- **Ranking-System (Einstufung, Hoch-/Herabstufung, ELO)** — docs_srs_ranking_levels, docs_srs_fa_18_einstufung, docs_srs_fa_19_hoch_herabstufung, docs_srs_fa_20_schach_elo, docs_plan_e1, docs_plan_e2, docs_plan_e13 [INFERRED 0.85]

## Communities (56 total, 11 thin omitted)

### Community 0 - "Cluster RankingError"
Cohesion: 0.06
Nodes (74): Pflichten des Backends, LevelVerdict, ScaleType, SportMode, determineRatingEligibility(), RatingEligibilityInput, RatingKind, ELO_K_FACTOR_ESTABLISHED (+66 more)

### Community 1 - "Backend-Abhaengigkeiten (API)"
Cohesion: 0.05
Nodes (44): dependencies, @gameradar/shared@*, @nestjs/common@^12.5.0, @nestjs/config@^12.1.1, @nestjs/core@^12.5.0, @nestjs/platform-express@^12.5.0, reflect-metadata@^0.2.2, rxjs@^7.8.2 (+36 more)

### Community 2 - "Frontend-Abhaengigkeiten (Web)"
Cohesion: 0.05
Nodes (44): dependencies, @gameradar/shared@*, react@^19.3.1, react-dom@^19.3.1, description, devDependencies, jsdom@^31.0.1, tailwindcss@^4.3.5 (+36 more)

### Community 3 - "Cluster with"
Cohesion: 0.05
Nodes (46): env, name, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress (+38 more)

### Community 4 - "Cluster api"
Cohesion: 0.05
Nodes (45): build, cap_drop, condition, depends_on, env_file, environment, image, init (+37 more)

### Community 5 - "Cluster vitest"
Cohesion: 0.10
Nodes (33): DISTRICT_MAX, DISTRICT_MIN, DistrictNumber, districtNumberSchema, VIENNA_DISTRICTS, ViennaDistrict, AUTH_PROVIDERS, AuthProvider (+25 more)

### Community 6 - "Lint- und Format-Werkzeuge"
Cohesion: 0.08
Nodes (31): description, devDependencies, eslint@^10.15.0, eslint-config-prettier@^10.1.8, @eslint/js@^10.0.1, prettier@^3.10.1, typescript@~6.0.3, typescript-eslint@^8.72.2 (+23 more)

### Community 7 - "Cluster db"
Cohesion: 0.08
Nodes (31): environment, healthcheck, image, init, ports, restart, volumes, POSTGRES_DB (+23 more)

### Community 8 - "Cluster main"
Cohesion: 0.12
Nodes (12): config_files(), extract_config(), extract_dockerfile(), extract_markdown(), extract_yaml(), is_excluded(), main(), make_edge() (+4 more)

### Community 9 - "Cluster tiles"
Cohesion: 0.09
Nodes (25): environment, healthcheck, image, init, networks, restart, volumes, POSTGRES_DB (+17 more)

### Community 10 - "Shared-Paket Abhaengigkeiten"
Cohesion: 0.09
Nodes (23): dependencies, zod@^4.6.7, description, devDependencies, vitest@^5.1.0, @vitest/coverage-v8@^5.1.0, exports, ./package.json (+15 more)

### Community 11 - "Cluster uuidSchema"
Cohesion: 0.14
Nodes (19): PLACEMENT_REASON_MAX, PLACEMENT_REASON_MIN, PlacementRequestInput, placementRequestSchema, base, eloSchema, emailSchema, levelSchema (+11 more)

### Community 12 - "API TypeScript-Konfiguration"
Cohesion: 0.12
Nodes (16): compilerOptions, declaration, emitDecoratorMetadata, experimentalDecorators, incremental, isolatedModules, module, moduleResolution (+8 more)

### Community 13 - "Cluster Clock"
Cohesion: 0.17
Nodes (13): BIRTH_YEAR_MIN, createRegisterSchema(), LoginInput, loginSchema, RegisterInput, registerSchema, NOW, schema (+5 more)

### Community 14 - "Cluster isAfter"
Cohesion: 0.22
Nodes (11): createEventSchema(), CreatePlaytimeInput, createPlaytimeSchema(), PLAYTIME_DURATION_MAX, PLAYTIME_DURATION_MIN, base, NOW, schema (+3 more)

### Community 15 - "Projektregeln und Einstieg"
Cohesion: 0.15
Nodes (11): index.html Root-Element und Modul-Einstieg main.tsx, CLAUDE.md (Projektregeln), apps/api NestJS-API, Conventional Commits, @gameradar/shared (Gemeinsame Bibliothek), Kachelquelle nur als Style-URL, npm-Workspaces Monorepo, Secrets nur in .env (+3 more)

### Community 16 - "Cluster publish"
Cohesion: 0.18
Nodes (12): jobs, publish, name, on, workflow_dispatch, permissions, contents, packages (+4 more)

### Community 17 - "Shared-Build-Skripte"
Cohesion: 0.17
Nodes (6): copy, root, copyInstead(), fs, path, resolveTarget()

### Community 18 - "Shared-Build (ESM) Konfiguration"
Cohesion: 0.15
Nodes (12): compilerOptions, declaration, declarationDir, module, moduleResolution, noEmit, outDir, rootDir (+4 more)

### Community 19 - "Web TypeScript-Konfiguration"
Cohesion: 0.17
Nodes (11): compilerOptions, jsx, lib, module, moduleResolution, noEmit, target, types (+3 more)

### Community 20 - "Ranking-Entscheidungen (Plan)"
Cohesion: 0.20
Nodes (6): docs/PLAN.md (Umsetzungsplan), FA-10 Warteliste einsehen, FA-20 Schach-ELO, TS-09a Schach-ELO Berechnung, npm run install:exfat (exFAT-Installation), npm run dev (Web 5173, API 3000)

### Community 21 - "Cluster with 2"
Cohesion: 0.17
Nodes (12): with, cache-from, cache-to, context, file, images, labels, password (+4 more)

### Community 22 - "Cluster VIENNA_BOUNDS"
Cohesion: 0.17
Nodes (10): CreateEventInput, EVENT_DESCRIPTION_MAX, EVENT_PARTICIPANTS_MAX, EVENT_PARTICIPANTS_MIN, EVENT_TITLE_MAX, EVENT_TITLE_MIN, base, NOW (+2 more)

### Community 23 - "Basis TypeScript-Konfiguration"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, lib, noFallthroughCasesInSwitch, noImplicitOverride, resolveJsonModule (+3 more)

### Community 24 - "Produktrahmen und Architektur (SRS)"
Cohesion: 0.20
Nodes (8): SRS GameRadar v0.04, Benutzerrollen Gast, Registriert, Event-Ersteller, Admin, FA-22 Benachrichtigungen, MapLibre mit PMTiles (OSM-Kacheln), PostgreSQL mit PostGIS, Season Pass (Kann-Kriterium), TS-10 Frisbee-Event mit Push, Web Push (VAPID)

### Community 25 - "Shared-Build (CJS) Konfiguration"
Cohesion: 0.18
Nodes (10): compilerOptions, module, moduleResolution, noEmit, outDir, rootDir, sourceMap, exclude (+2 more)

### Community 26 - "Einstufung und Level-Regeln"
Cohesion: 0.28
Nodes (5): FA-18 Einstufung, FA-19 Hoch- und Herabstufung, Ranking: 4 Stufen x 10 Levels, TS-08 Einstufungsanfrage mit Begruendung, TS-09 Level-Grenzen bei Stufenwechsel

### Community 27 - "Shared TypeScript-Konfiguration"
Cohesion: 0.25
Nodes (7): compilerOptions, module, moduleResolution, noEmit, extends, include, ../../tsconfig.base.json

### Community 28 - "Cluster env"
Cohesion: 0.29
Nodes (7): env, DEPLOY_HOST, DEPLOY_PATH, DEPLOY_USER, HAS_DEPLOY_SECRETS, IMAGE_OWNER, IMAGE_TAG

### Community 29 - "Cluster steps"
Cohesion: 0.29
Nodes (7): steps, KNOWN_HOSTS, SSH_KEY, env, if, name, run

### Community 30 - "NestJS CLI-Konfiguration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 32 - "Ergebnisbestaetigung und Manipulationsschutz"
Cohesion: 0.33
Nodes (4): FA-17 Ergebnis bestaetigen, Manipulationsschutz Ranking, TS-06 Ergebnis bestaetigen, TS-07 Strittiges Ergebnis

### Community 33 - "Spielzeiten und Ortsdetails"
Cohesion: 0.33
Nodes (5): FA-05 Ortsdetailansicht, FA-06 Spielzeit ankuendigen, TS-02 Basketballplatz finden, TS-11 Spielzeit in der Vergangenheit abgelehnt, Testszenarien TS-01 bis TS-11

### Community 34 - "Cluster Ranking-Logik"
Cohesion: 0.33
Nodes (5): A) Wann wird gewertet? (`determineRatingEligibility`), B) Level-Skala (`applyLevelVerdict`), C) Schach-ELO (`rateEloGame`), Fehler, Ranking-Logik

### Community 35 - "Cluster deploy"
Cohesion: 0.33
Nodes (6): environment, name, needs, runs-on, timeout-minutes, deploy

### Community 36 - "Cluster zod"
Cohesion: 0.40
Nodes (4): BIO_MAX, ProfileUpdateInput, profileUpdateSchema, zod

### Community 37 - "exFAT-Installations-Shim"
Cohesion: 0.33
Nodes (3): args, result, shim

### Community 38 - "E2E-Paket"
Cohesion: 0.40
Nodes (4): description, name, private, version

### Community 40 - "Prettier-Konfiguration"
Cohesion: 0.40
Nodes (4): endOfLine, printWidth, singleQuote, trailingComma

### Community 41 - "API Build-Konfiguration"
Cohesion: 0.50
Nodes (3): exclude, extends, ./tsconfig.json

### Community 42 - "Testplan und Phasen"
Cohesion: 0.50
Nodes (3): TS-01 bis TS-11 als Tests, Phasenplan 0.1 bis 10.5 mit Modellzuordnung, Playwright E2E-Workspace (Platzhalter)

### Community 43 - "Einladung und Chat"
Cohesion: 0.50
Nodes (4): FA-11 Einladen, FA-12 Einladung beantworten, FA-13 Chat, TS-05 Warteliste, Einladung und Chat

### Community 45 - "Cluster strategy"
Cohesion: 0.50
Nodes (4): image, strategy, fail-fast, matrix

### Community 48 - "Cluster concurrency"
Cohesion: 0.67
Nodes (3): concurrency, cancel-in-progress, group

### Community 49 - "Cluster steps 2"
Cohesion: 0.67
Nodes (3): steps, id, uses

## Knowledge Gaps
- **27 isolated node(s):** `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json` (+22 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 400 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Cluster vitest` to `Cluster RankingError`, `Frontend-Abhaengigkeiten (Web)`, `Cluster zod`, `Shared-Paket Abhaengigkeiten`, `Cluster uuidSchema`, `Cluster Clock`, `Cluster isAfter`, `Cluster VIENNA_BOUNDS`, `Health-Check und App-Code`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `CLAUDE.md (Projektregeln)` (e.g. with `NestJS 12 ist ESM-only` and `MapLibre mit PMTiles (OSM-Kacheln)`) actually correct?**
  _`CLAUDE.md (Projektregeln)` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json` to the rest of the system?**
  _27 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Cluster RankingError` be split into smaller, more focused modules?**
  _Cohesion score 0.06360582306830907 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `Backend-Abhaengigkeiten (API)` to `Health-Check und App-Code`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Backend-Abhaengigkeiten (API)` be split into smaller, more focused modules?**
  _Cohesion score 0.05152394775036284 - nodes in this community are weakly interconnected._
- **Should `Frontend-Abhaengigkeiten (Web)` be split into smaller, more focused modules?**
  _Cohesion score 0.054901960784313725 - nodes in this community are weakly interconnected._