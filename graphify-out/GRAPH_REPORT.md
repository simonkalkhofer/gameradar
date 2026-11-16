# Graph Report - GameRadar  (2026-11-16)

## Corpus Check
- 233 files · ~85,879 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1657 nodes · 3414 edges · 106 communities (93 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 54 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Health-Check und App-Code
- Cluster vitest
- Backend-Abhaengigkeiten (API)
- Frontend-Abhaengigkeiten (Web)
- Cluster with
- Cluster TIERS
- Cluster joinList
- Cluster applyLevelVerdict
- Cluster runImportPipeline
- Lint- und Format-Werkzeuge
- Cluster db
- Cluster main
- Cluster IconButton
- Cluster rateEloGame
- Cluster react
- Cluster ShapeGrid
- Cluster parseOverpass
- Cluster zod
- Cluster lucide-react
- Shared-Paket Abhaengigkeiten
- Cluster ImportFetchError
- Cluster Card
- Cluster parseOgdSportFacilities
- Cluster MapPage
- Cluster ApiError
- Cluster Badge
- Cluster PRIVACY_PATH
- Cluster RankTransition
- Cluster VenueQuery
- Cluster RankingError
- Cluster isAfter
- Cluster mergeDuplicates
- Cluster SplitText
- Cluster Clock
- Cluster RAW_SOURCES
- API TypeScript-Konfiguration
- Cluster VenueFacts
- Cluster toVenueQuery
- Cluster DURATION
- Cluster publish
- Cluster fetchVenues
- Cluster useMotion
- Cluster SourceMeta
- Cluster packages_shared_src_index_default_sports
- Shared-Build (CJS) Konfiguration
- Cluster periodToRange
- Cluster with 2
- Cluster renderReport
- Projektregeln und Einstieg
- Cluster VenueDetailDto
- Shared-Build (ESM) Konfiguration
- Cluster AuthProvider
- Cluster FilterDialog
- Cluster UserPosition
- Web TypeScript-Konfiguration
- Cluster services
- Cluster api
- Ranking-Entscheidungen (Plan)
- Basis TypeScript-Konfiguration
- Cluster main 2
- Cluster toListItem
- Produktrahmen und Architektur (SRS)
- Cluster districtNumberSchema
- Cluster Datenquellen und Import der fixen Spielorte
- Cluster MapPanel
- Cluster db 2
- Cluster parseVenueQueryParams
- Einstufung und Level-Regeln
- Cluster tiles
- Cluster web
- Cluster Öffentlichkeit
- Shared TypeScript-Konfiguration
- Cluster healthcheck
- Cluster env
- Cluster steps
- Shared-Build-Skripte
- NestJS CLI-Konfiguration
- Cluster APP_NAME
- Ergebnisbestaetigung und Manipulationsschutz
- Spielzeiten und Ortsdetails
- Cluster Ranking-Logik
- Cluster deploy
- exFAT-Installations-Shim
- Cluster ref_node_path
- Cluster depends_on
- Cluster environment
- E2E-Paket
- Prettier-Konfiguration
- Testplan und Phasen
- Cluster build
- Einladung und Chat
- Cluster Abruf-Regeln
- Cluster strategy
- Cluster base
- Cluster base 2
- Vite-Typen
- Zustimmung der Eltern
- Spielort-Import
- Cluster Test-Fixtures für den Import der Spielorte

## God Nodes (most connected - your core abstractions)
1. `react` - 47 edges
2. `vitest` - 43 edges
3. `lucide-react` - 32 edges
4. `RankingError` - 27 edges
5. `react-router` - 22 edges
6. `docs/PLAN.md (Umsetzungsplan)` - 22 edges
7. `EmptyState()` - 20 edges
8. `MapPage()` - 19 edges
9. `PageHeader()` - 17 edges
10. `@testing-library/react` - 17 edges

## Surprising Connections (you probably didn't know these)
- `RankingError` --references--> `Fehler`  [EXTRACTED]
  packages/shared/src/domain/ranking/errors.ts → docs/ranking-logik.md
- `applyLevelVerdict()` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/level.ts → docs/ranking-logik.md
- `rateEloGame()` --references--> `Pflichten des Backends`  [EXTRACTED]
  packages/shared/src/domain/ranking/elo.ts → docs/ranking-logik.md
- `initialRankForTier()` --references--> `B) Level-Skala (`applyLevelVerdict`)`  [EXTRACTED]
  packages/shared/src/domain/ranking/rank.ts → docs/ranking-logik.md
- `DEFAULT_SPORTS` --references--> `2. Ergebnisdateien (`data/import/`, nicht versioniert)`  [EXTRACTED]
  packages/shared/src/domain/sports.ts → docs/datenquellen.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Spielergebnis-Ablauf (Eintragen, Bestaetigen, Strittig)** — docs_srs_fa_17_ergebnis_bestaetigen, docs_plan_e6, docs_srs_ts_06, docs_srs_ts_07 [INFERRED 0.85]
- **Ranking-System (Einstufung, Hoch-/Herabstufung, ELO)** — docs_srs_ranking_levels, docs_srs_fa_18_einstufung, docs_srs_fa_19_hoch_herabstufung, docs_srs_fa_20_schach_elo, docs_plan_e1, docs_plan_e2, docs_plan_e13 [INFERRED 0.85]

## Communities (106 total, 13 thin omitted)

### Community 0 - "Health-Check und App-Code"
Cohesion: 0.05
Nodes (51): THEME_COLORS, SportBadge(), SportIcon(), sportStyle(), resolveSportIcon(), SPORT_ICONS, badgeImageId(), markerImageId() (+43 more)

### Community 1 - "Cluster vitest"
Cohesion: 0.06
Nodes (40): createQueryClient(), shouldRetry(), applyTheme(), isThemePreference(), readStoredTheme(), storeTheme(), THEME_LABELS_DE, THEME_PREFERENCES (+32 more)

### Community 2 - "Backend-Abhaengigkeiten (API)"
Cohesion: 0.05
Nodes (45): dependencies, @gameradar/shared@*, @nestjs/common@^12.5.0, @nestjs/config@^12.1.1, @nestjs/core@^12.5.0, @nestjs/platform-express@^12.5.0, reflect-metadata@^0.2.2, rxjs@^7.8.2 (+37 more)

### Community 3 - "Frontend-Abhaengigkeiten (Web)"
Cohesion: 0.05
Nodes (48): dependencies, @gameradar/shared@*, gsap@^3.15.1, @gsap/react@^2.1.2, lucide-react@^1.73.0, maplibre-gl@^6.18.0, pmtiles@^4.5.0, react@^19.3.1 (+40 more)

### Community 4 - "Cluster with"
Cohesion: 0.05
Nodes (46): env, name, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress (+38 more)

### Community 5 - "Cluster TIERS"
Cohesion: 0.11
Nodes (35): VIENNA_DISTRICTS, AUTH_PROVIDERS, AuthProvider, LEVEL_VERDICT_LABELS_DE, LEVEL_VERDICTS, PLACEMENT_STATUSES, PlacementStatus, SCALE_TYPES (+27 more)

### Community 6 - "Cluster joinList"
Cohesion: 0.06
Nodes (20): HELP_SOURCES_ANCHOR, DEMOTION, ELO_EXAMPLE, FAQ_SECTIONS, FaqItem, FaqSection, PROMOTION, SPORT_GROUPS (+12 more)

### Community 7 - "Cluster applyLevelVerdict"
Cohesion: 0.13
Nodes (25): LEVEL_VERDICT_DELTA, LevelVerdict, EloGameInput, EloPlayerInput, assertTier(), ForeignRankingError, applyLevelVerdict(), LevelVerdictResult (+17 more)

### Community 8 - "Cluster runImportPipeline"
Cohesion: 0.14
Nodes (26): boundaryToGeoJson(), DistrictLocator, districtsToGeoJson(), isAreaGeometry(), normalizeAreaGeometry(), parseBoundary(), parseDistricts(), roundRing() (+18 more)

### Community 9 - "Lint- und Format-Werkzeuge"
Cohesion: 0.07
Nodes (32): description, devDependencies, eslint@^10.15.0, eslint-config-prettier@^10.1.8, @eslint/js@^10.0.1, prettier@^3.10.1, typescript@~6.0.3, typescript-eslint@^8.72.2 (+24 more)

### Community 10 - "Cluster db"
Cohesion: 0.08
Nodes (31): environment, healthcheck, image, init, ports, restart, volumes, POSTGRES_DB (+23 more)

### Community 11 - "Cluster main"
Cohesion: 0.12
Nodes (12): config_files(), extract_config(), extract_dockerfile(), extract_markdown(), extract_yaml(), is_excluded(), main(), make_edge() (+4 more)

### Community 12 - "Cluster IconButton"
Cohesion: 0.12
Nodes (22): BadgeProps, BadgeTone, TONES, ButtonProps, ButtonSize, ButtonVariant, SIZES, VARIANTS (+14 more)

### Community 13 - "Cluster rateEloGame"
Cohesion: 0.13
Nodes (26): ELO_K_FACTOR_ESTABLISHED, ELO_K_FACTOR_PROVISIONAL, ELO_OUTCOMES, ELO_PROVISIONAL_GAMES, ELO_SCALE, EloClamp, EloGameResult, EloKFactor (+18 more)

### Community 14 - "Cluster react"
Cohesion: 0.14
Nodes (13): App(), AppErrorBoundary, RouteErrorPage(), AppShell(), ErrorFallback(), NAV_ITEMS, NavItem, Providers() (+5 more)

### Community 15 - "Cluster ShapeGrid"
Cohesion: 0.13
Nodes (25): Cascade, centerOf(), clamp(), DIRECTIONS, Engine, fadeMask(), flatView(), invert() (+17 more)

### Community 16 - "Cluster parseOverpass"
Cohesion: 0.11
Nodes (20): accessNoteOf(), amenitiesOf(), EXPLICITLY_PUBLIC_ACCESS, NON_PUBLIC_ACCESS, ORIGIN_OSM, osmExclusion(), OverpassElement, parseOverpass() (+12 more)

### Community 17 - "Cluster zod"
Cohesion: 0.14
Nodes (20): PLACEMENT_REASON_MAX, PLACEMENT_REASON_MIN, PlacementRequestInput, placementRequestSchema, base, eloSchema, emailSchema, levelSchema (+12 more)

### Community 18 - "Cluster lucide-react"
Cohesion: 0.28
Nodes (14): useAuth(), RequireAuth(), RequireAuthProps, buttonStyles(), EmptyState(), PageHeader(), ChatsPage(), FavoritesPage() (+6 more)

### Community 19 - "Shared-Paket Abhaengigkeiten"
Cohesion: 0.09
Nodes (23): dependencies, zod@^4.6.7, description, devDependencies, vitest@^5.1.0, @vitest/coverage-v8@^5.1.0, exports, ./package.json (+15 more)

### Community 20 - "Cluster ImportFetchError"
Cohesion: 0.13
Nodes (14): attempt(), DEFAULT_TIMEOUT_MS, FetchErrorKind, fetchText(), FetchTextOptions, FetchTextResult, ImportFetchError, isRetryable() (+6 more)

### Community 21 - "Cluster Card"
Cohesion: 0.17
Nodes (14): InlineLink(), PageToc(), TocEntry, Card(), ELEVATION, PROSE_CLASS, DATA_PROTECTION_AUTHORITY, LEGAL_SECTIONS (+6 more)

### Community 22 - "Cluster parseOgdSportFacilities"
Cohesion: 0.22
Nodes (18): expandOgdName(), streetFromOgdAddress(), stripDistrictPrefix(), asDistrict(), asString(), FacilityAccess, facilityAccess(), featuresOf() (+10 more)

### Community 23 - "Cluster MapPage"
Cohesion: 0.18
Nodes (18): useTheme(), FilterBar(), FilterBarProps, activeFilterCount(), hasAnyFilter(), MapView, useUserLocation(), pickStyleUrl() (+10 more)

### Community 24 - "Cluster ApiError"
Cohesion: 0.15
Nodes (13): AccessTokenProvider, accessTokenProvider(), ApiError, apiFetch(), ApiRequestOptions, buildUrl(), errorCodeFromBody(), readBody() (+5 more)

### Community 25 - "Cluster Badge"
Cohesion: 0.14
Nodes (7): LevelBadge(), LevelBadgeProps, levelLabel(), UNRATED_LABEL, Badge(), DEMO_START_RANK, RankDemo()

### Community 26 - "Cluster PRIVACY_PATH"
Cohesion: 0.13
Nodes (10): HELP_PATH, HELP_SOURCES_PATH, PRIVACY_PATH, ArrangeStep(), FeatureList(), ITEM, ONBOARDING_STEPS, OnboardingStep (+2 more)

### Community 27 - "Cluster RankTransition"
Cohesion: 0.22
Nodes (10): AnimatedNumber(), AnimatedNumberProps, EloTransition(), EloTransitionProps, describeRankChange(), NOTES, rankAnnouncement(), RankChange (+2 more)

### Community 28 - "Cluster VenueQuery"
Cohesion: 0.16
Nodes (14): FIXTURE_SPORTS, filterVenues(), fixtureApi, haversineMeters(), eventVenue, fixedVenue, sportDtoSchema, SportsResponse (+6 more)

### Community 29 - "Cluster RankingError"
Cohesion: 0.27
Nodes (15): Pflichten des Backends, determineRatingEligibility(), assertFlag(), assertLevel(), assertObject(), assertScaleType(), assertSportMode(), assertStepDelta() (+7 more)

### Community 30 - "Cluster isAfter"
Cohesion: 0.18
Nodes (15): CreateEventInput, createEventSchema(), EVENT_DESCRIPTION_MAX, EVENT_PARTICIPANTS_MAX, EVENT_PARTICIPANTS_MIN, EVENT_TITLE_MAX, EVENT_TITLE_MIN, VIENNA_BOUNDS (+7 more)

### Community 31 - "Cluster mergeDuplicates"
Cohesion: 0.17
Nodes (15): combine(), compareVenues(), DedupeResult, DEFAULT_DUPLICATE_DISTANCE_M, MergedGroup, mergeDuplicates(), ORIGIN_PRIORITY, originRank() (+7 more)

### Community 32 - "Cluster SplitText"
Cohesion: 0.14
Nodes (16): DEFAULT_FROM, DEFAULT_TO, fontsAreLoaded(), getEffect(), Kick, Look, SplitText(), SplitTextEffect (+8 more)

### Community 33 - "Cluster Clock"
Cohesion: 0.18
Nodes (13): BIRTH_YEAR_MIN, createRegisterSchema(), LoginInput, loginSchema, RegisterInput, registerSchema, NOW, schema (+5 more)

### Community 34 - "Cluster RAW_SOURCES"
Cohesion: 0.15
Nodes (15): RawData, RawSet, OGD_ATTRIBUTION, OGD_LICENSE, OSM_ATTRIBUTION, OSM_LICENSE, OVERPASS_QUERY, OVERPASS_URL (+7 more)

### Community 35 - "API TypeScript-Konfiguration"
Cohesion: 0.12
Nodes (16): compilerOptions, declaration, emitDecoratorMetadata, experimentalDecorators, incremental, isolatedModules, module, moduleResolution (+8 more)

### Community 36 - "Cluster VenueFacts"
Cohesion: 0.21
Nodes (10): SportLike, DialogProps, districtLabel(), sportsOfVenue(), VenueFacts(), VenueSportBadges(), VenuePreviewCard(), VenuePreviewCardProps (+2 more)

### Community 37 - "Cluster toVenueQuery"
Cohesion: 0.18
Nodes (13): DEFAULT_FILTERS, filtersFromSearchParams(), filtersToSearchParams(), isRealDate(), MapFilters, parsePeriod(), periodToParam(), RADIUS_OPTIONS (+5 more)

### Community 38 - "Cluster DURATION"
Cohesion: 0.21
Nodes (10): ContextSafe, FULL_MOTION_QUERY, MotionConfig, MotionContext, MotionSetup, REDUCED_MOTION_QUERY, DISTANCE, DURATION (+2 more)

### Community 39 - "Cluster publish"
Cohesion: 0.14
Nodes (15): concurrency, cancel-in-progress, group, jobs, publish, name, on, workflow_dispatch (+7 more)

### Community 40 - "Cluster fetchVenues"
Cohesion: 0.26
Nodes (12): fetchSports(), fetchVenue(), fetchVenues(), loadFixtureApi(), mapQueryKeys, Parser, parseResponse(), VENUE (+4 more)

### Community 41 - "Cluster useMotion"
Cohesion: 0.22
Nodes (9): OnboardingBackground(), ShapeGrid, TOKENS, OnboardingPage(), markOnboardingDone(), useMotion(), Mover(), Probe() (+1 more)

### Community 42 - "Cluster SourceMeta"
Cohesion: 0.20
Nodes (10): PipelineInput, cityBoundary, cityDistricts, metas, options, point(), syntheticInput(), polygon() (+2 more)

### Community 43 - "Cluster packages_shared_src_index_default_sports"
Cohesion: 0.22
Nodes (9): generateVenueName(), BALL_SPORTS, normalizeSportKeys(), OSM_SPORT_MAP, osmSportToKeys(), placeLabel(), SPORT_KEYS, SPORT_PLACE_LABEL (+1 more)

### Community 44 - "Shared-Build (CJS) Konfiguration"
Cohesion: 0.14
Nodes (12): exclude, extends, compilerOptions, module, moduleResolution, noEmit, outDir, rootDir (+4 more)

### Community 45 - "Cluster periodToRange"
Cohesion: 0.23
Nodes (13): periodToRange(), addCalendarDays(), DATE_TIME_FORMAT, formatViennaDateTime(), PARTS_FORMAT, startOfViennaDay(), TIME_FORMAT, VIENNA_TIME_ZONE (+5 more)

### Community 46 - "Cluster with 2"
Cohesion: 0.14
Nodes (14): steps, uses, with, cache-from, cache-to, context, file, images (+6 more)

### Community 47 - "Cluster renderReport"
Cohesion: 0.23
Nodes (10): haversineMeters(), OUTPUT_FILES, PipelineResult, escapeCell(), formatBytes(), REASON_LABEL, renderReport(), SOURCE_LABEL (+2 more)

### Community 48 - "Projektregeln und Einstieg"
Cohesion: 0.15
Nodes (11): index.html Root-Element und Modul-Einstieg main.tsx, CLAUDE.md (Projektregeln), apps/api NestJS-API, Conventional Commits, @gameradar/shared (Gemeinsame Bibliothek), Kachelquelle nur als Style-URL, npm-Workspaces Monorepo, Secrets nur in .env (+3 more)

### Community 49 - "Cluster VenueDetailDto"
Cohesion: 0.15
Nodes (8): VENUE_API_PATHS, VENUE_SOURCES, venueBaseShape, VenueDetailDto, VenueEventDto, venueEventDtoSchema, venueListItemDtoSchema, VenueSource

### Community 50 - "Shared-Build (ESM) Konfiguration"
Cohesion: 0.15
Nodes (12): compilerOptions, declaration, declarationDir, module, moduleResolution, noEmit, outDir, rootDir (+4 more)

### Community 51 - "Cluster AuthProvider"
Cohesion: 0.18
Nodes (8): AuthContext, AuthProvider(), AuthState, AuthUser, GUEST_STATE, BackLink(), SOURCE_LABELS, VenueDetailPage()

### Community 52 - "Cluster FilterDialog"
Cohesion: 0.26
Nodes (10): Dialog(), Choice(), FilterDialog(), FilterDialogProps, Group(), radiusLabel(), todayIsoDate(), PeriodFilter (+2 more)

### Community 53 - "Cluster UserPosition"
Cohesion: 0.24
Nodes (10): UserPosition, failure(), LOCATION_MESSAGES, LOCATION_TIMEOUT_MS, LocationFailure, LocationResult, requestBrowserPosition(), LocationContext (+2 more)

### Community 54 - "Web TypeScript-Konfiguration"
Cohesion: 0.17
Nodes (11): compilerOptions, jsx, lib, module, moduleResolution, noEmit, target, types (+3 more)

### Community 55 - "Cluster services"
Cohesion: 0.17
Nodes (11): name, networks, backend, edge, services, volumes, db_data, uploads (+3 more)

### Community 56 - "Cluster api"
Cohesion: 0.17
Nodes (12): cap_drop, depends_on, env_file, image, init, networks, restart, security_opt (+4 more)

### Community 57 - "Ranking-Entscheidungen (Plan)"
Cohesion: 0.20
Nodes (6): docs/PLAN.md (Umsetzungsplan), FA-10 Warteliste einsehen, FA-20 Schach-ELO, TS-09a Schach-ELO Berechnung, npm run install:exfat (exFAT-Installation), npm run dev (Web 5173, API 3000)

### Community 58 - "Basis TypeScript-Konfiguration"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, lib, noFallthroughCasesInSwitch, noImplicitOverride, resolveJsonModule (+3 more)

### Community 59 - "Cluster main 2"
Cohesion: 0.29
Nodes (10): CliOptions, defaultDataDir(), main(), parseArgs(), writeOutputs(), fetchAllRaw(), rawPaths(), readAllRaw() (+2 more)

### Community 60 - "Cluster toListItem"
Cohesion: 0.24
Nodes (10): buildVenues(), clamp(), DISTRICT_CENTERS, FIXTURE_VENUES, fixtureId(), FixtureVenue, LOAD_TIME, SPORT_IDS (+2 more)

### Community 61 - "Produktrahmen und Architektur (SRS)"
Cohesion: 0.20
Nodes (8): SRS GameRadar v0.04, Benutzerrollen Gast, Registriert, Event-Ersteller, Admin, FA-22 Benachrichtigungen, MapLibre mit PMTiles (OSM-Kacheln), PostgreSQL mit PostGIS, Season Pass (Kann-Kriterium), TS-10 Frisbee-Event mit Push, Web Push (VAPID)

### Community 62 - "Cluster districtNumberSchema"
Cohesion: 0.22
Nodes (8): DISTRICT_MAX, DISTRICT_MIN, DistrictNumber, districtNumberSchema, ViennaDistrict, BIO_MAX, ProfileUpdateInput, profileUpdateSchema

### Community 63 - "Cluster Datenquellen und Import der fixen Spielorte"
Cohesion: 0.22
Nodes (9): lat(), venue(), 2. Ergebnisdateien (`data/import/`, nicht versioniert), 4. Import starten, 5. Stand des ersten Laufs (2026-11-16), 6. Bekannte Lücken und Risiken, 7. Offene Punkte für den DB-Import, Datenquellen und Import der fixen Spielorte (+1 more)

### Community 64 - "Cluster MapPanel"
Cohesion: 0.27
Nodes (6): BoundaryProps, MapErrorBoundary, MapPanel(), MapPanelProps, MapUnavailable(), MapView

### Community 65 - "Cluster db 2"
Cohesion: 0.20
Nodes (10): environment, image, init, networks, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD (+2 more)

### Community 66 - "Cluster parseVenueQueryParams"
Cohesion: 0.24
Nodes (9): isoDateTimeStringSchema, parseVenueQueryParams(), splitList(), toNumber(), VENUE_RADIUS_MAX, VENUE_RADIUS_MIN, VENUE_SEARCH_MAX, VENUE_SEARCH_MIN (+1 more)

### Community 67 - "Einstufung und Level-Regeln"
Cohesion: 0.28
Nodes (5): FA-18 Einstufung, FA-19 Hoch- und Herabstufung, Ranking: 4 Stufen x 10 Levels, TS-08 Einstufungsanfrage mit Begruendung, TS-09 Level-Grenzen bei Stufenwechsel

### Community 68 - "Cluster tiles"
Cohesion: 0.25
Nodes (8): tiles, cap_drop, image, init, networks, restart, security_opt, volumes

### Community 69 - "Cluster web"
Cohesion: 0.25
Nodes (8): web, cap_drop, image, init, networks, ports, restart, security_opt

### Community 70 - "Cluster Öffentlichkeit"
Cohesion: 0.25
Nodes (8): 3. Zuordnungsregeln, Bezirke, Dubletten, Öffentlichkeit, Namen, Sportarten, no(), sport

### Community 71 - "Shared TypeScript-Konfiguration"
Cohesion: 0.25
Nodes (7): compilerOptions, module, moduleResolution, noEmit, extends, include, ../../tsconfig.base.json

### Community 72 - "Cluster healthcheck"
Cohesion: 0.48
Nodes (7): healthcheck, interval, retries, start_period, test, timeout, healthcheck

### Community 73 - "Cluster env"
Cohesion: 0.29
Nodes (7): env, DEPLOY_HOST, DEPLOY_PATH, DEPLOY_USER, HAS_DEPLOY_SECRETS, IMAGE_OWNER, IMAGE_TAG

### Community 74 - "Cluster steps"
Cohesion: 0.29
Nodes (7): steps, KNOWN_HOSTS, SSH_KEY, env, if, name, run

### Community 76 - "NestJS CLI-Konfiguration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 78 - "Ergebnisbestaetigung und Manipulationsschutz"
Cohesion: 0.33
Nodes (4): FA-17 Ergebnis bestaetigen, Manipulationsschutz Ranking, TS-06 Ergebnis bestaetigen, TS-07 Strittiges Ergebnis

### Community 79 - "Spielzeiten und Ortsdetails"
Cohesion: 0.33
Nodes (5): FA-05 Ortsdetailansicht, FA-06 Spielzeit ankuendigen, TS-02 Basketballplatz finden, TS-11 Spielzeit in der Vergangenheit abgelehnt, Testszenarien TS-01 bis TS-11

### Community 80 - "Cluster Ranking-Logik"
Cohesion: 0.33
Nodes (5): A) Wann wird gewertet? (`determineRatingEligibility`), B) Level-Skala (`applyLevelVerdict`), C) Schach-ELO (`rateEloGame`), Fehler, Ranking-Logik

### Community 81 - "Cluster deploy"
Cohesion: 0.33
Nodes (6): environment, name, needs, runs-on, timeout-minutes, deploy

### Community 82 - "exFAT-Installations-Shim"
Cohesion: 0.33
Nodes (3): args, result, shim

### Community 83 - "Cluster ref_node_path"
Cohesion: 0.40
Nodes (4): copyInstead(), fs, path, resolveTarget()

### Community 84 - "Cluster depends_on"
Cohesion: 0.40
Nodes (5): condition, api, tiles, condition, depends_on

### Community 85 - "Cluster environment"
Cohesion: 0.40
Nodes (5): environment, API_PORT, DATABASE_URL, NODE_ENV, UPLOAD_DIR

### Community 86 - "E2E-Paket"
Cohesion: 0.40
Nodes (4): description, name, private, version

### Community 88 - "Prettier-Konfiguration"
Cohesion: 0.40
Nodes (4): endOfLine, printWidth, singleQuote, trailingComma

### Community 89 - "Testplan und Phasen"
Cohesion: 0.50
Nodes (3): TS-01 bis TS-11 als Tests, Phasenplan 0.1 bis 10.5 mit Modellzuordnung, Playwright E2E-Workspace (Platzhalter)

### Community 90 - "Cluster build"
Cohesion: 0.67
Nodes (4): build, context, dockerfile, build

### Community 91 - "Einladung und Chat"
Cohesion: 0.50
Nodes (4): FA-11 Einladen, FA-12 Einladung beantworten, FA-13 Chat, TS-05 Warteliste, Einladung und Chat

### Community 93 - "Cluster Abruf-Regeln"
Cohesion: 0.50
Nodes (4): 1. Quellen, Abruf-Regeln, OGD Wien (Lizenz CC BY 4.0), OpenStreetMap (Lizenz ODbL 1.0)

### Community 94 - "Cluster strategy"
Cohesion: 0.50
Nodes (4): image, strategy, fail-fast, matrix

### Community 95 - "Cluster base"
Cohesion: 0.50
Nodes (3): base, NOW, schema

### Community 96 - "Cluster base 2"
Cohesion: 0.50
Nodes (3): base, NOW, schema

## Knowledge Gaps
- **37 isolated node(s):** `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `apps/api NestJS-API` (+32 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 649 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Cluster vitest` to `Health-Check und App-Code`, `Frontend-Abhaengigkeiten (Web)`, `Cluster TIERS`, `Cluster joinList`, `Cluster applyLevelVerdict`, `Cluster IconButton`, `Cluster rateEloGame`, `Cluster react`, `Cluster zod`, `Shared-Paket Abhaengigkeiten`, `Cluster ApiError`, `Cluster Badge`, `Cluster VenueQuery`, `Cluster RankingError`, `Cluster Clock`, `Cluster toVenueQuery`, `Cluster fetchVenues`, `Cluster useMotion`, `Cluster districtNumberSchema`, `Cluster APP_NAME`, `Cluster base`, `Cluster base 2`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **What connects `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json` to the rest of the system?**
  _37 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Health-Check und App-Code` be split into smaller, more focused modules?**
  _Cohesion score 0.05242566510172144 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Cluster react` to `Health-Check und App-Code`, `Cluster vitest`, `Frontend-Abhaengigkeiten (Web)`, `Cluster joinList`, `Cluster IconButton`, `Cluster ShapeGrid`, `Cluster lucide-react`, `Cluster Card`, `Cluster MapPage`, `Cluster Badge`, `Cluster PRIVACY_PATH`, `Cluster RankTransition`, `Cluster SplitText`, `Cluster VenueFacts`, `Cluster DURATION`, `Cluster useMotion`, `Cluster AuthProvider`, `Cluster FilterDialog`, `Cluster UserPosition`, `Cluster MapPanel`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `Cluster vitest` be split into smaller, more focused modules?**
  _Cohesion score 0.05879692446856626 - nodes in this community are weakly interconnected._
- **Should `Backend-Abhaengigkeiten (API)` be split into smaller, more focused modules?**
  _Cohesion score 0.050314465408805034 - nodes in this community are weakly interconnected._
- **Should `Frontend-Abhaengigkeiten (Web)` be split into smaller, more focused modules?**
  _Cohesion score 0.05254901960784314 - nodes in this community are weakly interconnected._