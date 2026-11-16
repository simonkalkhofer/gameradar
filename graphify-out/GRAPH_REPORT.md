# Graph Report - GameRadar  (2026-11-16)

## Corpus Check
- 183 files · ~63,598 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1367 nodes · 2748 edges · 99 communities (87 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Cluster MapPage
- Backend-Abhaengigkeiten (API)
- Frontend-Abhaengigkeiten (Web)
- Cluster with
- Cluster react
- Lint- und Format-Werkzeuge
- Cluster db
- Cluster main
- Cluster rateEloGame
- Cluster RankingError
- Cluster TIERS
- Cluster lucide-react
- Cluster ShapeGrid
- Shared-Paket Abhaengigkeiten
- Cluster uuidSchema
- Cluster MapView
- Cluster toListItem
- Cluster applyLevelVerdict
- Cluster LevelBadge
- Cluster RankTransition
- Cluster ScaleType
- Cluster Button
- Cluster SportDto
- API TypeScript-Konfiguration
- Cluster useMotion
- Cluster Clock
- Cluster fetchVenues
- Cluster OnboardingPage
- Cluster districtNumberSchema
- Cluster isAfter
- Cluster ApiError
- Cluster vitest
- Cluster readStoredTheme
- Projektregeln und Einstieg
- Cluster config
- Health-Check und App-Code
- Cluster publish
- Shared-Build-Skripte
- Shared-Build (ESM) Konfiguration
- Cluster @tanstack/react-query
- Cluster SplitText
- Cluster venuesToFeatureCollection
- Cluster setReducedMotion
- Web TypeScript-Konfiguration
- Cluster services
- Cluster api
- Ranking-Entscheidungen (Plan)
- Cluster with 2
- Cluster VENUE_API_PATHS
- Cluster VIENNA_BOUNDS
- Basis TypeScript-Konfiguration
- Produktrahmen und Architektur (SRS)
- Shared-Build (CJS) Konfiguration
- Cluster SportBadge
- Cluster MapPanel
- Cluster db 2
- Cluster VenueQuery
- Cluster apps_web_src_features_map_map
- Cluster expectContrast
- Einstufung und Level-Regeln
- Cluster Card
- Cluster packages_shared_src_index_default_sports
- Cluster tiles
- Cluster web
- Shared TypeScript-Konfiguration
- Cluster healthcheck
- Cluster env
- Cluster steps
- Cluster show
- NestJS CLI-Konfiguration
- Cluster APP_NAME
- Cluster AppShell
- Ergebnisbestaetigung und Manipulationsschutz
- Spielzeiten und Ortsdetails
- Cluster deploy
- Cluster zod
- exFAT-Installations-Shim
- Cluster depends_on
- Cluster environment
- E2E-Paket
- Cluster React Bits (übernommene Komponenten
- Prettier-Konfiguration
- API Build-Konfiguration
- Testplan und Phasen
- Cluster build
- Einladung und Chat
- Cluster strategy
- Vite-Typen
- Zustimmung der Eltern
- Spielort-Import
- Cluster concurrency
- Cluster steps 2

## God Nodes (most connected - your core abstractions)
1. `react` - 43 edges
2. `vitest` - 40 edges
3. `lucide-react` - 31 edges
4. `RankingError` - 27 edges
5. `EmptyState()` - 23 edges
6. `docs/PLAN.md (Umsetzungsplan)` - 22 edges
7. `MapPage()` - 19 edges
8. `buttonStyles()` - 19 edges
9. `PageHeader()` - 19 edges
10. `react-router` - 19 edges

## Surprising Connections (you probably didn't know these)
- `RankingError` --references--> `Fehler`  [EXTRACTED]
  packages/shared/src/domain/ranking/errors.ts → docs/ranking-logik.md
- `applyLevelVerdict()` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/level.ts → docs/ranking-logik.md
- `determineRatingEligibility()` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/eligibility.ts → docs/ranking-logik.md
- `rateEloGame()` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/elo.ts → docs/ranking-logik.md
- `RankingError` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/errors.ts → docs/ranking-logik.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Spielergebnis-Ablauf (Eintragen, Bestaetigen, Strittig)** — docs_srs_fa_17_ergebnis_bestaetigen, docs_plan_e6, docs_srs_ts_06, docs_srs_ts_07 [INFERRED 0.85]
- **Ranking-System (Einstufung, Hoch-/Herabstufung, ELO)** — docs_srs_ranking_levels, docs_srs_fa_18_einstufung, docs_srs_fa_19_hoch_herabstufung, docs_srs_fa_20_schach_elo, docs_plan_e1, docs_plan_e2, docs_plan_e13 [INFERRED 0.85]

## Communities (99 total, 12 thin omitted)

### Community 0 - "Cluster MapPage"
Cohesion: 0.06
Nodes (64): Dialog(), FilterBar(), FilterBarProps, Choice(), FilterDialog(), FilterDialogProps, Group(), radiusLabel() (+56 more)

### Community 1 - "Backend-Abhaengigkeiten (API)"
Cohesion: 0.05
Nodes (45): dependencies, @gameradar/shared@*, @nestjs/common@^12.5.0, @nestjs/config@^12.1.1, @nestjs/core@^12.5.0, @nestjs/platform-express@^12.5.0, reflect-metadata@^0.2.2, rxjs@^7.8.2 (+37 more)

### Community 2 - "Frontend-Abhaengigkeiten (Web)"
Cohesion: 0.05
Nodes (47): dependencies, gsap@^3.15.1, @gsap/react@^2.1.2, lucide-react@^1.73.0, maplibre-gl@^6.18.0, pmtiles@^4.5.0, react@^19.3.1, react-dom@^19.3.1 (+39 more)

### Community 3 - "Cluster with"
Cohesion: 0.05
Nodes (46): env, name, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress (+38 more)

### Community 4 - "Cluster react"
Cohesion: 0.11
Nodes (22): Badge(), BadgeProps, BadgeTone, TONES, ButtonProps, ButtonSize, ButtonVariant, SIZES (+14 more)

### Community 5 - "Lint- und Format-Werkzeuge"
Cohesion: 0.08
Nodes (31): description, devDependencies, eslint@^10.15.0, eslint-config-prettier@^10.1.8, @eslint/js@^10.0.1, prettier@^3.10.1, typescript@~6.0.3, typescript-eslint@^8.72.2 (+23 more)

### Community 6 - "Cluster db"
Cohesion: 0.08
Nodes (31): environment, healthcheck, image, init, ports, restart, volumes, POSTGRES_DB (+23 more)

### Community 7 - "Cluster main"
Cohesion: 0.12
Nodes (12): config_files(), extract_config(), extract_dockerfile(), extract_markdown(), extract_yaml(), is_excluded(), main(), make_edge() (+4 more)

### Community 8 - "Cluster rateEloGame"
Cohesion: 0.13
Nodes (26): ELO_K_FACTOR_ESTABLISHED, ELO_K_FACTOR_PROVISIONAL, ELO_PROVISIONAL_GAMES, ELO_SCALE, EloClamp, EloGameResult, EloKFactor, EloOutcome (+18 more)

### Community 9 - "Cluster RankingError"
Cohesion: 0.14
Nodes (22): A) Wann wird gewertet? (`determineRatingEligibility`), B) Level-Skala (`applyLevelVerdict`), C) Schach-ELO (`rateEloGame`), Fehler, Pflichten des Backends, Ranking-Logik, assertLevel(), assertTier() (+14 more)

### Community 10 - "Cluster TIERS"
Cohesion: 0.17
Nodes (24): VIENNA_DISTRICTS, AUTH_PROVIDERS, AuthProvider, LEVEL_VERDICT_DELTA, LEVEL_VERDICT_LABELS_DE, LEVEL_VERDICTS, PLACEMENT_STATUSES, PlacementStatus (+16 more)

### Community 11 - "Cluster lucide-react"
Cohesion: 0.30
Nodes (16): useAuth(), RequireAuth(), RequireAuthProps, buttonStyles(), EmptyState(), PageHeader(), ChatsPage(), FavoritesPage() (+8 more)

### Community 12 - "Cluster ShapeGrid"
Cohesion: 0.13
Nodes (25): Cascade, centerOf(), clamp(), DIRECTIONS, Engine, fadeMask(), flatView(), invert() (+17 more)

### Community 13 - "Shared-Paket Abhaengigkeiten"
Cohesion: 0.09
Nodes (23): dependencies, zod@^4.6.7, description, devDependencies, vitest@^5.1.0, @vitest/coverage-v8@^5.1.0, exports, ./package.json (+15 more)

### Community 14 - "Cluster uuidSchema"
Cohesion: 0.14
Nodes (19): PLACEMENT_REASON_MAX, PLACEMENT_REASON_MIN, PlacementRequestInput, placementRequestSchema, base, eloSchema, emailSchema, levelSchema (+11 more)

### Community 15 - "Cluster MapView"
Cohesion: 0.16
Nodes (20): badgeImageId(), parseMarkerImageId(), CLUSTER_FONT, MapApi, MapView(), MAX_BOUNDS, motionDuration(), registerPmtilesProtocol() (+12 more)

### Community 16 - "Cluster toListItem"
Cohesion: 0.15
Nodes (17): buildVenues(), clamp(), DISTRICT_CENTERS, FIXTURE_SPORTS, FIXTURE_VENUES, fixtureId(), FixtureVenue, LOAD_TIME (+9 more)

### Community 17 - "Cluster applyLevelVerdict"
Cohesion: 0.16
Nodes (13): LevelVerdict, EloGameInput, EloPlayerInput, assertStepDelta(), ForeignRankingError, applyLevelVerdict(), LevelVerdictResult, previewLevelVerdicts() (+5 more)

### Community 18 - "Cluster LevelBadge"
Cohesion: 0.13
Nodes (7): LevelBadge(), LevelBadgeProps, levelLabel(), UNRATED_LABEL, DEMO_START_RANK, RankDemo(), LevelStep()

### Community 19 - "Cluster RankTransition"
Cohesion: 0.21
Nodes (10): AnimatedNumber(), AnimatedNumberProps, EloTransition(), EloTransitionProps, describeRankChange(), NOTES, rankAnnouncement(), RankChange (+2 more)

### Community 20 - "Cluster ScaleType"
Cohesion: 0.17
Nodes (14): ScaleType, SportMode, RATING_INELIGIBILITY_REASONS, RATING_KINDS, RatingEligibility, RatingEligibilityInput, RatingIneligibilityReason, RatingKind (+6 more)

### Community 21 - "Cluster Button"
Cohesion: 0.19
Nodes (8): App(), AppErrorBoundary, RouteErrorPage(), ErrorFallback(), Providers(), routes, Button(), container

### Community 22 - "Cluster SportDto"
Cohesion: 0.24
Nodes (14): PageSkeleton(), Skeleton(), VenueListProps, districtLabel(), sportsOfVenue(), VenueFacts(), VenueSportBadges(), VenuePreviewCard() (+6 more)

### Community 23 - "API TypeScript-Konfiguration"
Cohesion: 0.12
Nodes (16): compilerOptions, declaration, emitDecoratorMetadata, experimentalDecorators, incremental, isolatedModules, module, moduleResolution (+8 more)

### Community 24 - "Cluster useMotion"
Cohesion: 0.23
Nodes (10): ContextSafe, FULL_MOTION_QUERY, isReducedMotion(), MotionConfig, MotionContext, MotionSetup, REDUCED_MOTION_QUERY, useMotion() (+2 more)

### Community 25 - "Cluster Clock"
Cohesion: 0.17
Nodes (13): BIRTH_YEAR_MIN, createRegisterSchema(), LoginInput, loginSchema, RegisterInput, registerSchema, NOW, schema (+5 more)

### Community 26 - "Cluster fetchVenues"
Cohesion: 0.23
Nodes (13): fetchSports(), fetchVenue(), fetchVenues(), loadFixtureApi(), mapQueryKeys, Parser, parseResponse(), VENUE (+5 more)

### Community 27 - "Cluster OnboardingPage"
Cohesion: 0.20
Nodes (10): OnboardingBackground(), ShapeGrid, TOKENS, OnboardingPage(), markOnboardingDone(), DISTANCE, DURATION, EASE (+2 more)

### Community 28 - "Cluster districtNumberSchema"
Cohesion: 0.15
Nodes (14): DISTRICT_MAX, DISTRICT_MIN, DistrictNumber, districtNumberSchema, ViennaDistrict, isoDateTimeStringSchema, parseVenueQueryParams(), splitList() (+6 more)

### Community 29 - "Cluster isAfter"
Cohesion: 0.22
Nodes (11): createEventSchema(), CreatePlaytimeInput, createPlaytimeSchema(), PLAYTIME_DURATION_MAX, PLAYTIME_DURATION_MIN, base, NOW, schema (+3 more)

### Community 30 - "Cluster ApiError"
Cohesion: 0.22
Nodes (10): AccessTokenProvider, accessTokenProvider(), ApiError, apiFetch(), ApiRequestOptions, buildUrl(), errorCodeFromBody(), readBody() (+2 more)

### Community 31 - "Cluster vitest"
Cohesion: 0.29
Nodes (6): heading(), openStep(), lagSmoothing, renderApp(), @testing-library/react, vitest

### Community 32 - "Cluster readStoredTheme"
Cohesion: 0.23
Nodes (12): applyTheme(), isThemePreference(), readStoredTheme(), storeTheme(), THEME_COLORS, THEME_LABELS_DE, THEME_PREFERENCES, THEME_STORAGE_KEY (+4 more)

### Community 33 - "Projektregeln und Einstieg"
Cohesion: 0.15
Nodes (11): index.html Root-Element und Modul-Einstieg main.tsx, CLAUDE.md (Projektregeln), apps/api NestJS-API, Conventional Commits, @gameradar/shared (Gemeinsame Bibliothek), Kachelquelle nur als Style-URL, npm-Workspaces Monorepo, Secrets nur in .env (+3 more)

### Community 34 - "Cluster config"
Cohesion: 0.17
Nodes (6): AppConfig, config, DEFAULT_API_BASE_URL, MapViewProps, GeoCallback, GeoErrorCallback

### Community 35 - "Health-Check und App-Code"
Cohesion: 0.28
Nodes (9): SportIcon(), SportLike, sportStyle(), resolveSportIcon(), contrastRatio(), hexToRgb(), isHexColor(), pickOnColor() (+1 more)

### Community 36 - "Cluster publish"
Cohesion: 0.18
Nodes (12): jobs, publish, name, on, workflow_dispatch, permissions, contents, packages (+4 more)

### Community 37 - "Shared-Build-Skripte"
Cohesion: 0.17
Nodes (6): copy, root, copyInstead(), fs, path, resolveTarget()

### Community 38 - "Shared-Build (ESM) Konfiguration"
Cohesion: 0.15
Nodes (12): compilerOptions, declaration, declarationDir, module, moduleResolution, noEmit, outDir, rootDir (+4 more)

### Community 39 - "Cluster @tanstack/react-query"
Cohesion: 0.23
Nodes (8): AuthContext, AuthProvider(), AuthState, AuthUser, GUEST_STATE, createQueryClient(), shouldRetry(), @tanstack/react-query

### Community 40 - "Cluster SplitText"
Cohesion: 0.21
Nodes (11): DEFAULT_FROM, DEFAULT_TO, fontsAreLoaded(), getEffect(), Kick, Look, SplitText(), SplitTextEffect (+3 more)

### Community 41 - "Cluster venuesToFeatureCollection"
Cohesion: 0.26
Nodes (8): markerImageId(), pickPrimarySport(), [BASKETBALL, CHESS], SPORTS, VenueFeature, VenueFeatureCollection, VenueFeatureProperties, venuesToFeatureCollection()

### Community 42 - "Cluster setReducedMotion"
Cohesion: 0.26
Nodes (9): isOnboardingDone(), ONBOARDING_STORAGE_KEY, createMatchMedia(), Listener, listeners, matchesQuery(), setReducedMotion(), setSystemColorScheme() (+1 more)

### Community 43 - "Web TypeScript-Konfiguration"
Cohesion: 0.17
Nodes (11): compilerOptions, jsx, lib, module, moduleResolution, noEmit, target, types (+3 more)

### Community 44 - "Cluster services"
Cohesion: 0.17
Nodes (11): name, networks, backend, edge, services, volumes, db_data, uploads (+3 more)

### Community 45 - "Cluster api"
Cohesion: 0.17
Nodes (12): cap_drop, depends_on, env_file, image, init, networks, restart, security_opt (+4 more)

### Community 46 - "Ranking-Entscheidungen (Plan)"
Cohesion: 0.20
Nodes (6): docs/PLAN.md (Umsetzungsplan), FA-10 Warteliste einsehen, FA-20 Schach-ELO, TS-09a Schach-ELO Berechnung, npm run install:exfat (exFAT-Installation), npm run dev (Web 5173, API 3000)

### Community 47 - "Cluster with 2"
Cohesion: 0.17
Nodes (12): with, cache-from, cache-to, context, file, images, labels, password (+4 more)

### Community 48 - "Cluster VENUE_API_PATHS"
Cohesion: 0.17
Nodes (7): VENUE_API_PATHS, VENUE_SOURCES, venueBaseShape, VenueEventDto, venueEventDtoSchema, venueListItemDtoSchema, VenuesResponse

### Community 49 - "Cluster VIENNA_BOUNDS"
Cohesion: 0.17
Nodes (10): CreateEventInput, EVENT_DESCRIPTION_MAX, EVENT_PARTICIPANTS_MAX, EVENT_PARTICIPANTS_MIN, EVENT_TITLE_MAX, EVENT_TITLE_MIN, base, NOW (+2 more)

### Community 50 - "Basis TypeScript-Konfiguration"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, lib, noFallthroughCasesInSwitch, noImplicitOverride, resolveJsonModule (+3 more)

### Community 51 - "Produktrahmen und Architektur (SRS)"
Cohesion: 0.20
Nodes (8): SRS GameRadar v0.04, Benutzerrollen Gast, Registriert, Event-Ersteller, Admin, FA-22 Benachrichtigungen, MapLibre mit PMTiles (OSM-Kacheln), PostgreSQL mit PostGIS, Season Pass (Kann-Kriterium), TS-10 Frisbee-Event mit Push, Web Push (VAPID)

### Community 52 - "Shared-Build (CJS) Konfiguration"
Cohesion: 0.18
Nodes (10): compilerOptions, module, moduleResolution, noEmit, outDir, rootDir, sourceMap, exclude (+2 more)

### Community 53 - "Cluster SportBadge"
Cohesion: 0.24
Nodes (9): SportBadge(), ArrangeStep(), FeatureList(), ITEM, ONBOARDING_STEPS, OnboardingStep, SpotsStep(), StartStep() (+1 more)

### Community 54 - "Cluster MapPanel"
Cohesion: 0.27
Nodes (6): BoundaryProps, MapErrorBoundary, MapPanel(), MapPanelProps, MapUnavailable(), MapView

### Community 55 - "Cluster db 2"
Cohesion: 0.20
Nodes (10): environment, image, init, networks, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD (+2 more)

### Community 56 - "Cluster VenueQuery"
Cohesion: 0.22
Nodes (8): eventVenue, fixedVenue, sport, sportDtoSchema, SportsResponse, sportsResponseSchema, VenueQuery, venueDetailDtoSchema

### Community 57 - "Cluster apps_web_src_features_map_map"
Cohesion: 0.22
Nodes (3): CSS_WITHOUT_COMMENTS, Mode, tokens

### Community 58 - "Cluster expectContrast"
Cohesion: 0.22
Nodes (7): expectContrast(), measured, Mode, MODES, STATUS, SURFACES, tokens

### Community 59 - "Einstufung und Level-Regeln"
Cohesion: 0.28
Nodes (5): FA-18 Einstufung, FA-19 Hoch- und Herabstufung, Ranking: 4 Stufen x 10 Levels, TS-08 Einstufungsanfrage mit Begruendung, TS-09 Level-Grenzen bei Stufenwechsel

### Community 60 - "Cluster Card"
Cohesion: 0.36
Nodes (6): useTheme(), Card(), CardProps, ELEVATION, SettingsPage(), THEME_HINTS

### Community 62 - "Cluster tiles"
Cohesion: 0.25
Nodes (8): tiles, cap_drop, image, init, networks, restart, security_opt, volumes

### Community 63 - "Cluster web"
Cohesion: 0.25
Nodes (8): web, cap_drop, image, init, networks, ports, restart, security_opt

### Community 64 - "Shared TypeScript-Konfiguration"
Cohesion: 0.25
Nodes (7): compilerOptions, module, moduleResolution, noEmit, extends, include, ../../tsconfig.base.json

### Community 65 - "Cluster healthcheck"
Cohesion: 0.48
Nodes (7): healthcheck, interval, retries, start_period, test, timeout, healthcheck

### Community 66 - "Cluster env"
Cohesion: 0.29
Nodes (7): env, DEPLOY_HOST, DEPLOY_PATH, DEPLOY_USER, HAS_DEPLOY_SECRETS, IMAGE_OWNER, IMAGE_TAG

### Community 67 - "Cluster steps"
Cohesion: 0.29
Nodes (7): steps, KNOWN_HOSTS, SSH_KEY, env, if, name, run

### Community 68 - "Cluster show"
Cohesion: 0.48
Nodes (7): determineRatingEligibility(), assertFlag(), assertScaleType(), assertSportMode(), assertVerdict(), isOneOf(), show()

### Community 69 - "NestJS CLI-Konfiguration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 71 - "Cluster AppShell"
Cohesion: 0.40
Nodes (3): AppShell(), NAV_ITEMS, NavItem

### Community 72 - "Ergebnisbestaetigung und Manipulationsschutz"
Cohesion: 0.33
Nodes (4): FA-17 Ergebnis bestaetigen, Manipulationsschutz Ranking, TS-06 Ergebnis bestaetigen, TS-07 Strittiges Ergebnis

### Community 73 - "Spielzeiten und Ortsdetails"
Cohesion: 0.33
Nodes (5): FA-05 Ortsdetailansicht, FA-06 Spielzeit ankuendigen, TS-02 Basketballplatz finden, TS-11 Spielzeit in der Vergangenheit abgelehnt, Testszenarien TS-01 bis TS-11

### Community 74 - "Cluster deploy"
Cohesion: 0.33
Nodes (6): environment, name, needs, runs-on, timeout-minutes, deploy

### Community 75 - "Cluster zod"
Cohesion: 0.40
Nodes (4): BIO_MAX, ProfileUpdateInput, profileUpdateSchema, zod

### Community 76 - "exFAT-Installations-Shim"
Cohesion: 0.33
Nodes (3): args, result, shim

### Community 77 - "Cluster depends_on"
Cohesion: 0.40
Nodes (5): condition, api, tiles, condition, depends_on

### Community 78 - "Cluster environment"
Cohesion: 0.40
Nodes (5): environment, API_PORT, DATABASE_URL, NODE_ENV, UPLOAD_DIR

### Community 79 - "E2E-Paket"
Cohesion: 0.40
Nodes (4): description, name, private, version

### Community 80 - "Cluster React Bits (übernommene Komponenten"
Cohesion: 0.40
Nodes (4): Übernommen, React Bits (übernommene Komponenten), Regeln, Verworfen (brauchen ein nicht freigegebenes Paket)

### Community 82 - "Prettier-Konfiguration"
Cohesion: 0.40
Nodes (4): endOfLine, printWidth, singleQuote, trailingComma

### Community 83 - "API Build-Konfiguration"
Cohesion: 0.50
Nodes (3): exclude, extends, ./tsconfig.json

### Community 84 - "Testplan und Phasen"
Cohesion: 0.50
Nodes (3): TS-01 bis TS-11 als Tests, Phasenplan 0.1 bis 10.5 mit Modellzuordnung, Playwright E2E-Workspace (Platzhalter)

### Community 85 - "Cluster build"
Cohesion: 0.67
Nodes (4): build, context, dockerfile, build

### Community 86 - "Einladung und Chat"
Cohesion: 0.50
Nodes (4): FA-11 Einladen, FA-12 Einladung beantworten, FA-13 Chat, TS-05 Warteliste, Einladung und Chat

### Community 88 - "Cluster strategy"
Cohesion: 0.50
Nodes (4): image, strategy, fail-fast, matrix

### Community 92 - "Cluster concurrency"
Cohesion: 0.67
Nodes (3): concurrency, cancel-in-progress, group

### Community 93 - "Cluster steps 2"
Cohesion: 0.67
Nodes (3): steps, id, uses

## Knowledge Gaps
- **29 isolated node(s):** `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json` (+24 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 554 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Cluster vitest` to `Cluster MapPage`, `Frontend-Abhaengigkeiten (Web)`, `Cluster react`, `Cluster rateEloGame`, `Cluster RankingError`, `Cluster TIERS`, `Shared-Paket Abhaengigkeiten`, `Cluster uuidSchema`, `Cluster toListItem`, `Cluster applyLevelVerdict`, `Cluster LevelBadge`, `Cluster ScaleType`, `Cluster Button`, `Cluster useMotion`, `Cluster Clock`, `Cluster fetchVenues`, `Cluster isAfter`, `Cluster ApiError`, `Cluster config`, `Cluster venuesToFeatureCollection`, `Cluster setReducedMotion`, `Cluster VIENNA_BOUNDS`, `Cluster VenueQuery`, `Cluster apps_web_src_features_map_map`, `Cluster expectContrast`, `Cluster packages_shared_src_index_default_sports`, `Cluster APP_NAME`, `Cluster zod`?**
  _High betweenness centrality (0.151) - this node is a cross-community bridge._
- **What connects `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json` to the rest of the system?**
  _29 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Cluster MapPage` be split into smaller, more focused modules?**
  _Cohesion score 0.05789473684210526 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Cluster react` to `Cluster MapPage`, `Frontend-Abhaengigkeiten (Web)`, `Cluster lucide-react`, `Cluster ShapeGrid`, `Cluster MapView`, `Cluster LevelBadge`, `Cluster RankTransition`, `Cluster Button`, `Cluster SportDto`, `Cluster useMotion`, `Cluster OnboardingPage`, `Cluster readStoredTheme`, `Cluster config`, `Health-Check und App-Code`, `Cluster @tanstack/react-query`, `Cluster SplitText`, `Cluster SportBadge`, `Cluster MapPanel`, `Cluster Card`, `Cluster AppShell`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `Backend-Abhaengigkeiten (API)` be split into smaller, more focused modules?**
  _Cohesion score 0.050314465408805034 - nodes in this community are weakly interconnected._
- **Should `Frontend-Abhaengigkeiten (Web)` be split into smaller, more focused modules?**
  _Cohesion score 0.05442176870748299 - nodes in this community are weakly interconnected._
- **Should `Cluster with` be split into smaller, more focused modules?**
  _Cohesion score 0.04625346901017576 - nodes in this community are weakly interconnected._