# Graph Report - GameRadar  (2026-11-16)

## Corpus Check
- 150 files · ~46,686 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1135 nodes · 2097 edges · 77 communities (67 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 50 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Cluster react
- Cluster useMotion
- Backend-Abhaengigkeiten (API)
- Health-Check und App-Code
- Cluster with
- Cluster vitest
- Cluster applyLevelVerdict
- Lint- und Format-Werkzeuge
- Cluster rateEloGame
- Cluster db
- Cluster TIERS
- Cluster main
- Cluster ShapeGrid
- Shared-Paket Abhaengigkeiten
- Cluster uuidSchema
- Frontend-Abhaengigkeiten (Web)
- Cluster apiFetch
- Cluster isAfter
- Cluster RankingError
- Cluster Clock
- API TypeScript-Konfiguration
- Cluster SplitText
- Cluster determineRatingEligibility
- Projektregeln und Einstieg
- Cluster publish
- Shared-Build-Skripte
- Shared-Build (ESM) Konfiguration
- Web TypeScript-Konfiguration
- Cluster services
- Cluster api
- Ranking-Entscheidungen (Plan)
- Cluster with 2
- Basis TypeScript-Konfiguration
- Produktrahmen und Architektur (SRS)
- Shared-Build (CJS) Konfiguration
- Cluster dependencies
- Cluster db 2
- Einstufung und Level-Regeln
- Cluster tiles
- Cluster web
- Shared TypeScript-Konfiguration
- Cluster @tailwindcss/vite
- Cluster scripts
- Cluster healthcheck
- Cluster Pflichten des Backends
- Cluster env
- Cluster steps
- NestJS CLI-Konfiguration
- Ergebnisbestaetigung und Manipulationsschutz
- Spielzeiten und Ortsdetails
- Cluster deploy
- Cluster zod
- exFAT-Installations-Shim
- Cluster depends_on
- Cluster environment
- E2E-Paket
- Prettier-Konfiguration
- API Build-Konfiguration
- Testplan und Phasen
- Cluster build
- Einladung und Chat
- Cluster React Bits (übernommene Komponenten
- Cluster strategy
- Cluster base
- Cluster base 2
- Vite-Typen
- Zustimmung der Eltern
- Spielort-Import
- Cluster concurrency
- Cluster steps 2

## God Nodes (most connected - your core abstractions)
1. `vitest` - 33 edges
2. `react` - 31 edges
3. `RankingError` - 27 edges
4. `lucide-react` - 24 edges
5. `docs/PLAN.md (Umsetzungsplan)` - 22 edges
6. `EmptyState()` - 20 edges
7. `buttonStyles()` - 19 edges
8. `PageHeader()` - 18 edges
9. `react-router` - 16 edges
10. `CLAUDE.md (Projektregeln)` - 14 edges

## Surprising Connections (you probably didn't know these)
- `RankingError` --references--> `Fehler`  [EXTRACTED]
  packages/shared/src/domain/ranking/errors.ts → docs/ranking-logik.md
- `RankingError` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/errors.ts → docs/ranking-logik.md
- `determineRatingEligibility()` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/eligibility.ts → docs/ranking-logik.md
- `rateEloGame()` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/elo.ts → docs/ranking-logik.md
- `isRankingError()` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/errors.ts → docs/ranking-logik.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Spielergebnis-Ablauf (Eintragen, Bestaetigen, Strittig)** — docs_srs_fa_17_ergebnis_bestaetigen, docs_plan_e6, docs_srs_ts_06, docs_srs_ts_07 [INFERRED 0.85]
- **Ranking-System (Einstufung, Hoch-/Herabstufung, ELO)** — docs_srs_ranking_levels, docs_srs_fa_18_einstufung, docs_srs_fa_19_hoch_herabstufung, docs_srs_fa_20_schach_elo, docs_plan_e1, docs_plan_e2, docs_plan_e13 [INFERRED 0.85]

## Communities (77 total, 10 thin omitted)

### Community 0 - "Cluster react"
Cohesion: 0.05
Nodes (66): App(), AppErrorBoundary, RouteErrorPage(), AppShell(), RequireAuth(), RequireAuthProps, ErrorFallback(), NAV_ITEMS (+58 more)

### Community 1 - "Cluster useMotion"
Cohesion: 0.06
Nodes (32): LevelBadge(), LevelBadgeProps, levelLabel(), UNRATED_LABEL, AnimatedNumber(), AnimatedNumberProps, EloTransition(), EloTransitionProps (+24 more)

### Community 2 - "Backend-Abhaengigkeiten (API)"
Cohesion: 0.05
Nodes (45): dependencies, @gameradar/shared@*, @nestjs/common@^12.5.0, @nestjs/config@^12.1.1, @nestjs/core@^12.5.0, @nestjs/platform-express@^12.5.0, reflect-metadata@^0.2.2, rxjs@^7.8.2 (+37 more)

### Community 3 - "Health-Check und App-Code"
Cohesion: 0.08
Nodes (28): HealthResponse, AuthContext, AuthState, AuthUser, GUEST_STATE, useAuth(), BLIP_POSITIONS, RadarMotif() (+20 more)

### Community 4 - "Cluster with"
Cohesion: 0.05
Nodes (46): env, name, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress (+38 more)

### Community 5 - "Cluster vitest"
Cohesion: 0.09
Nodes (31): @tanstack/react-query@^5.107.1, AuthProvider(), Providers(), createQueryClient(), shouldRetry(), applyTheme(), isThemePreference(), readStoredTheme() (+23 more)

### Community 6 - "Cluster applyLevelVerdict"
Cohesion: 0.13
Nodes (25): LevelVerdict, EloPlayerInput, ForeignRankingError, applyLevelVerdict(), LevelVerdictResult, previewLevelVerdicts(), TierChange, assertValidSkillRank() (+17 more)

### Community 7 - "Lint- und Format-Werkzeuge"
Cohesion: 0.08
Nodes (31): description, devDependencies, eslint@^10.15.0, eslint-config-prettier@^10.1.8, @eslint/js@^10.0.1, prettier@^3.10.1, typescript@~6.0.3, typescript-eslint@^8.72.2 (+23 more)

### Community 8 - "Cluster rateEloGame"
Cohesion: 0.12
Nodes (29): ELO_K_FACTOR_ESTABLISHED, ELO_K_FACTOR_PROVISIONAL, ELO_OUTCOMES, ELO_PROVISIONAL_GAMES, ELO_SCALE, EloClamp, EloGameInput, EloGameResult (+21 more)

### Community 9 - "Cluster db"
Cohesion: 0.08
Nodes (31): environment, healthcheck, image, init, ports, restart, volumes, POSTGRES_DB (+23 more)

### Community 10 - "Cluster TIERS"
Cohesion: 0.12
Nodes (27): DISTRICT_MAX, DISTRICT_MIN, DistrictNumber, districtNumberSchema, VIENNA_DISTRICTS, ViennaDistrict, AUTH_PROVIDERS, AuthProvider (+19 more)

### Community 11 - "Cluster main"
Cohesion: 0.12
Nodes (12): config_files(), extract_config(), extract_dockerfile(), extract_markdown(), extract_yaml(), is_excluded(), main(), make_edge() (+4 more)

### Community 12 - "Cluster ShapeGrid"
Cohesion: 0.13
Nodes (25): Cascade, centerOf(), clamp(), DIRECTIONS, Engine, fadeMask(), flatView(), invert() (+17 more)

### Community 13 - "Shared-Paket Abhaengigkeiten"
Cohesion: 0.09
Nodes (23): dependencies, zod@^4.6.7, description, devDependencies, vitest@^5.1.0, @vitest/coverage-v8@^5.1.0, exports, ./package.json (+15 more)

### Community 14 - "Cluster uuidSchema"
Cohesion: 0.14
Nodes (19): PLACEMENT_REASON_MAX, PLACEMENT_REASON_MIN, PlacementRequestInput, placementRequestSchema, base, eloSchema, emailSchema, levelSchema (+11 more)

### Community 15 - "Frontend-Abhaengigkeiten (Web)"
Cohesion: 0.13
Nodes (19): description, devDependencies, jsdom@^31.0.1, tailwindcss@^4.3.5, @testing-library/dom@^10.4.2, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3, @types/react@^19.3.0 (+11 more)

### Community 16 - "Cluster apiFetch"
Cohesion: 0.15
Nodes (13): AccessTokenProvider, accessTokenProvider(), ApiError, apiFetch(), ApiRequestOptions, buildUrl(), errorCodeFromBody(), readBody() (+5 more)

### Community 17 - "Cluster isAfter"
Cohesion: 0.18
Nodes (15): CreateEventInput, createEventSchema(), EVENT_DESCRIPTION_MAX, EVENT_PARTICIPANTS_MAX, EVENT_PARTICIPANTS_MIN, EVENT_TITLE_MAX, EVENT_TITLE_MIN, VIENNA_BOUNDS (+7 more)

### Community 18 - "Cluster RankingError"
Cohesion: 0.29
Nodes (14): assertFlag(), assertGamesPlayed(), assertLevel(), assertScaleType(), assertSportMode(), assertStepDelta(), assertTier(), assertVerdict() (+6 more)

### Community 19 - "Cluster Clock"
Cohesion: 0.18
Nodes (13): BIRTH_YEAR_MIN, createRegisterSchema(), LoginInput, loginSchema, RegisterInput, registerSchema, NOW, schema (+5 more)

### Community 20 - "API TypeScript-Konfiguration"
Cohesion: 0.12
Nodes (16): compilerOptions, declaration, emitDecoratorMetadata, experimentalDecorators, incremental, isolatedModules, module, moduleResolution (+8 more)

### Community 21 - "Cluster SplitText"
Cohesion: 0.20
Nodes (13): DEFAULT_FROM, DEFAULT_TO, fontsAreLoaded(), getEffect(), Kick, Look, SplitText(), SplitTextEffect (+5 more)

### Community 22 - "Cluster determineRatingEligibility"
Cohesion: 0.23
Nodes (10): ScaleType, SportMode, determineRatingEligibility(), RATING_INELIGIBILITY_REASONS, RATING_KINDS, RatingEligibility, RatingEligibilityInput, RatingIneligibilityReason (+2 more)

### Community 23 - "Projektregeln und Einstieg"
Cohesion: 0.15
Nodes (11): index.html Root-Element und Modul-Einstieg main.tsx, CLAUDE.md (Projektregeln), apps/api NestJS-API, Conventional Commits, @gameradar/shared (Gemeinsame Bibliothek), Kachelquelle nur als Style-URL, npm-Workspaces Monorepo, Secrets nur in .env (+3 more)

### Community 24 - "Cluster publish"
Cohesion: 0.18
Nodes (12): jobs, publish, name, on, workflow_dispatch, permissions, contents, packages (+4 more)

### Community 25 - "Shared-Build-Skripte"
Cohesion: 0.17
Nodes (6): copy, root, copyInstead(), fs, path, resolveTarget()

### Community 26 - "Shared-Build (ESM) Konfiguration"
Cohesion: 0.15
Nodes (12): compilerOptions, declaration, declarationDir, module, moduleResolution, noEmit, outDir, rootDir (+4 more)

### Community 27 - "Web TypeScript-Konfiguration"
Cohesion: 0.17
Nodes (11): compilerOptions, jsx, lib, module, moduleResolution, noEmit, target, types (+3 more)

### Community 28 - "Cluster services"
Cohesion: 0.17
Nodes (11): name, networks, backend, edge, services, volumes, db_data, uploads (+3 more)

### Community 29 - "Cluster api"
Cohesion: 0.17
Nodes (12): cap_drop, depends_on, env_file, image, init, networks, restart, security_opt (+4 more)

### Community 30 - "Ranking-Entscheidungen (Plan)"
Cohesion: 0.20
Nodes (6): docs/PLAN.md (Umsetzungsplan), FA-10 Warteliste einsehen, FA-20 Schach-ELO, TS-09a Schach-ELO Berechnung, npm run install:exfat (exFAT-Installation), npm run dev (Web 5173, API 3000)

### Community 31 - "Cluster with 2"
Cohesion: 0.17
Nodes (12): with, cache-from, cache-to, context, file, images, labels, password (+4 more)

### Community 32 - "Basis TypeScript-Konfiguration"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, lib, noFallthroughCasesInSwitch, noImplicitOverride, resolveJsonModule (+3 more)

### Community 33 - "Produktrahmen und Architektur (SRS)"
Cohesion: 0.20
Nodes (8): SRS GameRadar v0.04, Benutzerrollen Gast, Registriert, Event-Ersteller, Admin, FA-22 Benachrichtigungen, MapLibre mit PMTiles (OSM-Kacheln), PostgreSQL mit PostGIS, Season Pass (Kann-Kriterium), TS-10 Frisbee-Event mit Push, Web Push (VAPID)

### Community 34 - "Shared-Build (CJS) Konfiguration"
Cohesion: 0.18
Nodes (10): compilerOptions, module, moduleResolution, noEmit, outDir, rootDir, sourceMap, exclude (+2 more)

### Community 35 - "Cluster dependencies"
Cohesion: 0.20
Nodes (10): dependencies, gsap@^3.15.1, @gsap/react@^2.1.2, lucide-react@^1.73.0, react@^19.3.1, react-dom@^19.3.1, react-router@^8.5.1, gsap (+2 more)

### Community 36 - "Cluster db 2"
Cohesion: 0.20
Nodes (10): environment, image, init, networks, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD (+2 more)

### Community 37 - "Einstufung und Level-Regeln"
Cohesion: 0.28
Nodes (5): FA-18 Einstufung, FA-19 Hoch- und Herabstufung, Ranking: 4 Stufen x 10 Levels, TS-08 Einstufungsanfrage mit Begruendung, TS-09 Level-Grenzen bei Stufenwechsel

### Community 38 - "Cluster tiles"
Cohesion: 0.25
Nodes (8): tiles, cap_drop, image, init, networks, restart, security_opt, volumes

### Community 39 - "Cluster web"
Cohesion: 0.25
Nodes (8): web, cap_drop, image, init, networks, ports, restart, security_opt

### Community 40 - "Shared TypeScript-Konfiguration"
Cohesion: 0.25
Nodes (7): compilerOptions, module, moduleResolution, noEmit, extends, include, ../../tsconfig.base.json

### Community 41 - "Cluster @tailwindcss/vite"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.3.5, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 42 - "Cluster scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, preview, test, typecheck

### Community 43 - "Cluster healthcheck"
Cohesion: 0.48
Nodes (7): healthcheck, interval, retries, start_period, test, timeout, healthcheck

### Community 44 - "Cluster Pflichten des Backends"
Cohesion: 0.29
Nodes (6): A) Wann wird gewertet? (`determineRatingEligibility`), B) Level-Skala (`applyLevelVerdict`), C) Schach-ELO (`rateEloGame`), Fehler, Pflichten des Backends, Ranking-Logik

### Community 45 - "Cluster env"
Cohesion: 0.29
Nodes (7): env, DEPLOY_HOST, DEPLOY_PATH, DEPLOY_USER, HAS_DEPLOY_SECRETS, IMAGE_OWNER, IMAGE_TAG

### Community 46 - "Cluster steps"
Cohesion: 0.29
Nodes (7): steps, KNOWN_HOSTS, SSH_KEY, env, if, name, run

### Community 47 - "NestJS CLI-Konfiguration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 48 - "Ergebnisbestaetigung und Manipulationsschutz"
Cohesion: 0.33
Nodes (4): FA-17 Ergebnis bestaetigen, Manipulationsschutz Ranking, TS-06 Ergebnis bestaetigen, TS-07 Strittiges Ergebnis

### Community 49 - "Spielzeiten und Ortsdetails"
Cohesion: 0.33
Nodes (5): FA-05 Ortsdetailansicht, FA-06 Spielzeit ankuendigen, TS-02 Basketballplatz finden, TS-11 Spielzeit in der Vergangenheit abgelehnt, Testszenarien TS-01 bis TS-11

### Community 50 - "Cluster deploy"
Cohesion: 0.33
Nodes (6): environment, name, needs, runs-on, timeout-minutes, deploy

### Community 51 - "Cluster zod"
Cohesion: 0.40
Nodes (4): BIO_MAX, ProfileUpdateInput, profileUpdateSchema, zod

### Community 52 - "exFAT-Installations-Shim"
Cohesion: 0.33
Nodes (3): args, result, shim

### Community 53 - "Cluster depends_on"
Cohesion: 0.40
Nodes (5): condition, api, tiles, condition, depends_on

### Community 54 - "Cluster environment"
Cohesion: 0.40
Nodes (5): environment, API_PORT, DATABASE_URL, NODE_ENV, UPLOAD_DIR

### Community 55 - "E2E-Paket"
Cohesion: 0.40
Nodes (4): description, name, private, version

### Community 57 - "Prettier-Konfiguration"
Cohesion: 0.40
Nodes (4): endOfLine, printWidth, singleQuote, trailingComma

### Community 58 - "API Build-Konfiguration"
Cohesion: 0.50
Nodes (3): exclude, extends, ./tsconfig.json

### Community 59 - "Testplan und Phasen"
Cohesion: 0.50
Nodes (3): TS-01 bis TS-11 als Tests, Phasenplan 0.1 bis 10.5 mit Modellzuordnung, Playwright E2E-Workspace (Platzhalter)

### Community 60 - "Cluster build"
Cohesion: 0.67
Nodes (4): build, context, dockerfile, build

### Community 61 - "Einladung und Chat"
Cohesion: 0.50
Nodes (4): FA-11 Einladen, FA-12 Einladung beantworten, FA-13 Chat, TS-05 Warteliste, Einladung und Chat

### Community 62 - "Cluster React Bits (übernommene Komponenten"
Cohesion: 0.50
Nodes (3): React Bits (übernommene Komponenten), Regeln, Verworfen (brauchen ein nicht freigegebenes Paket)

### Community 64 - "Cluster strategy"
Cohesion: 0.50
Nodes (4): image, strategy, fail-fast, matrix

### Community 65 - "Cluster base"
Cohesion: 0.50
Nodes (3): base, NOW, schema

### Community 66 - "Cluster base 2"
Cohesion: 0.50
Nodes (3): base, NOW, schema

### Community 70 - "Cluster concurrency"
Cohesion: 0.67
Nodes (3): concurrency, cancel-in-progress, group

### Community 71 - "Cluster steps 2"
Cohesion: 0.67
Nodes (3): steps, id, uses

## Knowledge Gaps
- **29 isolated node(s):** `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json` (+24 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 484 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Cluster vitest` to `Cluster react`, `Cluster useMotion`, `Cluster base`, `Health-Check und App-Code`, `Cluster base 2`, `Cluster applyLevelVerdict`, `Cluster rateEloGame`, `Cluster TIERS`, `Shared-Paket Abhaengigkeiten`, `Cluster uuidSchema`, `Frontend-Abhaengigkeiten (Web)`, `Cluster apiFetch`, `Cluster RankingError`, `Cluster Clock`, `Cluster zod`, `Cluster determineRatingEligibility`?**
  _High betweenness centrality (0.163) - this node is a cross-community bridge._
- **What connects `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json` to the rest of the system?**
  _29 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Cluster react` be split into smaller, more focused modules?**
  _Cohesion score 0.05402930402930403 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Cluster react` to `Cluster useMotion`, `Health-Check und App-Code`, `Cluster dependencies`, `Cluster vitest`, `Cluster ShapeGrid`, `Frontend-Abhaengigkeiten (Web)`, `Cluster SplitText`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `Cluster useMotion` be split into smaller, more focused modules?**
  _Cohesion score 0.062003968253968256 - nodes in this community are weakly interconnected._
- **Why does `CLAUDE.md (Projektregeln)` connect `Projektregeln und Einstieg` to `Produktrahmen und Architektur (SRS)`, `Testplan und Phasen`, `Ranking-Entscheidungen (Plan)`, `Spielzeiten und Ortsdetails`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `Backend-Abhaengigkeiten (API)` be split into smaller, more focused modules?**
  _Cohesion score 0.050314465408805034 - nodes in this community are weakly interconnected._