# GameRadar

Sprache: Deutsch (Oberfläche, Doku). Code, Kommentare, Bezeichner: Englisch.

**Verbindliche Entscheidungen: `docs/PLAN.md`** (Entscheidungen E1–E16, Architektur, freigegebene Pakete, Phasen). Diese Datei nicht ändern, wenn nicht ausdrücklich beauftragt. Anforderungen: `docs/srs/SRS_GameRadar_v0.04.txt`.

## Kurzbeschreibung

Web-App (PWA): Spielorte in Wien finden und sich zum Spielen verabreden. Stand: Frontend-Rahmen (Navigation, Designsystem), Onboarding, Karte mit Filtern und Detailseite gegen eine Entwicklungs-Fixture und die Ranking-Logik im Shared-Paket; das Backend hat bisher nur den Health-Endpoint und das Import-Skript für die fixen Spielorte (ohne Datenbank).

GitHub: `https://github.com/simonkalkhofer/gameradar` (**öffentlich** seit 2026-12-02 – nichts Privates committen: keine Zugangsdaten, keine echten Personendaten), Branch `main`. Git auf exFAT immer mit `git -c safe.directory=G:/Claude/Projekte/GameRadar ...`.

## Stack

- Monorepo mit npm-Workspaces (Node 24, npm 11)
- `apps/web`: React 19 + TypeScript + Vite + Tailwind CSS 4, Tests mit Vitest + Testing Library
- `apps/api`: NestJS 12 (ESM, ohne Datenbank), `@nestjs/config`, Präfix `/api/v1`, Tests mit Jest (ESM-Modus)
- `packages/shared` (`@gameradar/shared`): Typen, zod-Schemas, reine Logik; Dual-Build (ESM + CJS) mit `tsc`, Tests mit Vitest
- `e2e`: Platzhalter, Playwright folgt in Task 10.1
- Werkzeuge: TypeScript 6, ESLint (Flat Config, typescript-eslint), Prettier

## Ordnerstruktur

```
apps/api        NestJS-API
apps/web        React-Web-App
packages/shared Gemeinsame Bibliothek (@gameradar/shared)
e2e             End-to-End-Tests (Platzhalter)
scripts         Hilfsskripte (exFAT-Installationshilfe)
docker          Dockerfiles (api, web), nginx-Konfigurationen (web, tiles), db/init (SQL)
data/tiles      PMTiles-Datei für den Kachelserver (nicht versioniert)
data/import     Ergebnisse des Spielort-Imports (nicht versioniert, siehe Abschnitt „Import der Spielorte“)
.github         Workflows: ci.yml (Prüfungen + Image-Build), deploy.yml (manuell, GHCR + SSH)
docs            PLAN.md, datenquellen.md, srs/
.claude         launch.json (Dev-Server web, api)
```

## Befehle (im Projektordner)

- `npm install` (auf Laufwerk G: = exFAT ohne Symlinks stattdessen `npm run install:exfat`, siehe unten)
- `npm run dev` startet alle Dev-Server (Web 5173, API 3000; Vite proxyt `/api` nach `localhost:3000`)
- `npm run lint`, `npm run typecheck`, `npm run build`, `npm test`, `npm run format` laufen über alle Workspaces
- `typecheck` und `test` bauen vorher `@gameradar/shared` (`npm run build:shared`)
- Docker (Kontext = Repo-Root): `docker compose up -d --build` (Produktion, Port `WEB_PORT`, Standard 8080); `docker compose -f docker-compose.dev.yml up -d` (db 5432, Kacheln 8081, Mailpit 1025/8025, nur 127.0.0.1). In Containern `npm ci`, nicht das exFAT-Skript
- Einzelner Workspace: `npm run <skript> -w @gameradar/web` (bzw. `api`, `shared`)

### exFAT-Besonderheit (Laufwerk G:)

G: ist exFAT und unterstützt keine Symlinks/Junctions, die npm-Workspaces brauchen. `npm run install:exfat` lädt
`scripts/exfat-symlink-shim.cjs` vor, das Workspace-Links durch Kopien ersetzt. Die Kopie von `@gameradar/shared`
unter `node_modules/@gameradar/shared` wird bei jedem `build` von `@gameradar/shared` aktualisiert. Auch bei weiteren
`npm install -w ...`-Aufrufen `NODE_OPTIONS="--require <absoluter Pfad>/scripts/exfat-symlink-shim.cjs"` setzen.
Auf NTFS/Linux genügt `npm install`.

## Konventionen (Kurzfassung aus PLAN.md Abschnitt 2)

- REST unter `/api/v1`, Swagger unter `/api/docs`, Socket.IO für Chat/Echtzeit
- PostgreSQL + PostGIS über TypeORM, nur Migrationen (`synchronize: false`), Tabellen in `snake_case`
- Prüfregeln (SRS 4.2.5) als zod-Schemas in `@gameradar/shared`, in Web und API genutzt
- Level-Stufen im Code: `BEGINNER`, `ADVANCED`, `VERY_GOOD`, `PRO`, je Level 1–10
- Auth: kurzlebiges Access-JWT nur im Speicher, Refresh-Token als httpOnly-Cookie mit Rotation (nur Hash in DB); Passwort-Hash Argon2 (Fallback `bcryptjs`)
- Kachelquelle nur als Style-URL in der Konfiguration
- Animationen nur mit GSAP über `useGSAP`, nur `transform`/`opacity`, `prefers-reduced-motion` via `gsap.matchMedia`
- React-Bits-Komponenten nur über den Skill mit `--dest`
- Tests: Jest (API), Vitest (Web, Shared), Playwright (E2E); TS-01 bis TS-11 müssen als Tests existieren
- Secrets nur in `.env` (nicht im Repo), Vorlage `.env.example`
- Conventional Commits; Commits macht der Manager nach der Prüfung
- **Keine `Co-Authored-By`-Zeile** (und keine andere KI-Namensnennung) in Commit-Nachrichten oder PR-Beschreibungen; Autor ist nur der Nutzer (Wunsch des Nutzers, Vorrang vor Standardvorgaben)
- Neue Pakete außerhalb der freigegebenen Liste nur nach Rückfrage beim Nutzer

## Frontend (`apps/web`)

Ordner in `apps/web/src`:

- `app/` App-Infrastruktur: `routes.tsx` (Routen, alle Seiten lazy), `AppShell.tsx` (Skip-Link, Navigation, `main`), `Providers.tsx` (Theme, React Query, Auth), `config.ts` (`import.meta.env`), `api/client.ts` (`apiFetch`, `ApiError`, `setAccessTokenProvider`), `auth/` (`AuthProvider`/`useAuth` = Platzhalter, immer Gast; `RequireAuth`), `theme.ts` + `ThemeProvider.tsx`, `navigation.ts` (die fünf Nav-Einträge), Fehlerbehandlung (`AppErrorBoundary`, `ErrorFallback`)
- `components/` fachliche Komponenten (`SportBadge`/`SportIcon`, `LevelBadge`, `RadarMotif`, `sportIcons.ts` = Zuordnung `iconKey` → lucide-Icon); `components/ui/` Grund-Komponenten (Button, IconButton, Card, FormField/Input, Badge, EmptyState, PageHeader, Skeleton), keine UI-Bibliothek
- `features/` fachliche Bereiche (bisher `onboarding/`: Route `/willkommen`, Schlüssel `gameradar-onboarding-done`); `components/ranking/` (`RankTransition`, `EloTransition`, `AnimatedNumber`); `components/reactbits/` (übernommene React-Bits-Komponenten)
- `pages/` eine Datei pro Route, benannter Export (`MapPage`, `SettingsPage`, ...); neue Seite = Datei + Eintrag in `app/routes.tsx`
- `styles/` `tokens.css` (Design-Tokens), `base.css` (Grundstile), `index.css` (Einstieg); `lib/` reine Helfer (`color.ts`: WCAG-Kontrast, `useTokenColors.ts`, `motion/` = GSAP-Grundlage)
- Tests liegen neben dem Code (`*.test.ts(x)`), `test/renderApp.tsx` rendert die ganze App an einer Route

Design-Tokens und Theme:

- Einzige Quelle: `src/styles/tokens.css`. Jede Farbe steht dort einmal als `--color-<name>: light-dark(#hell, #dunkel);` (6-stelliges Hex) in einem Tailwind-`@theme static`-Block; daraus entstehen Utilities wie `bg-surface`, `text-fg-muted`, `border-border-strong`. Die Tailwind-Standardpalette ist abgeschaltet.
- Der Kontrast-Test (`src/styles/contrast.test.ts`) liest genau diese Datei: Text/Fläche >= 4.5:1, Akzent-/Danger-Button >= 4.5:1, Badge-Text auf `-soft`-Fläche >= 4.5:1, Fokus-Ring und `border-strong` >= 3:1.
- **Neue Farben nur als Token** in `tokens.css` (immer beide Designs) und dann im Test abdecken. Keine Hex-Werte oder Tailwind-Farbklassen in Komponenten. Einzige Ausnahme: Sportfarben kommen aus `DEFAULT_SPORTS[].color` und werden per CSS-Variable `--sport-color` gesetzt (Icon darauf: schwarz/weiß je Kontrast, nie als Text auf Flächen).
- Theme: `data-theme="system|light|dark"` am `<html>`; `system` folgt `prefers-color-scheme` (über `color-scheme` in `base.css`). Wahl in `localStorage` (`gameradar-theme`), gesetzt von `ThemeProvider`/`applyTheme`. Ein Inline-Skript in `index.html` setzt das Theme vor dem ersten Paint. `<meta name="theme-color">` je Design; die Farbwerte in `index.html` und `theme.ts` müssen `--color-bg` entsprechen (Test prüft das).
- Rem-basiert (Browser-Schriftgröße bleibt wirksam), System-Schriftstapel, Touch-Ziele >= 44 px, Safe-Areas über `--safe-*`, Navigationshöhe über `--nav-block`. Animationen: siehe Abschnitt „Animationen“ (GSAP); eigene CSS-Übergänge nur bei Hover/Fokus (bei `prefers-reduced-motion` aus).
- Konfiguration: `VITE_API_BASE_URL` (Standard `/api/v1`), `VITE_MAP_STYLE_URL` (+ `_DARK`, `VITE_USE_FIXTURES`, siehe Abschnitt Karte); Vorlage `apps/web/.env.example`. Seitentitel setzt `PageHeader` über `<title>` (React 19).

## Hilfe und Rechtstexte (`apps/web`)

- Seiten: `/hilfe` (`pages/HelpPage.tsx`, FAQ als native `<details>`, Sprungmarken je Abschnitt; Anker wie `/hilfe#datenquellen` öffnen und fokussieren den Eintrag über `lib/useHashTarget.ts`) und `/datenschutz` (`pages/PrivacyPage.tsx`). Beide sind für Gäste offen und lazy. Pfade und Anker stehen in `app/paths.ts`.
- Inhalte als Daten/Komponenten: `features/help/content.tsx` (FAQ-Abschnitte), `features/legal/content.tsx` (Datenschutz-Abschnitte), `features/legal/retention.ts` (Löschfristen laut SRS 4.1.2; fehlen in `@gameradar/shared`, das Backend muss dieselben Zahlen nutzen), `features/help/sources.ts` (Quellenangaben).
- **Zahlen und Bezeichnungen aus Konstanten, nicht abtippen**: Stufen (`TIER_LABELS_DE`), Bewertungstexte (`LEVEL_VERDICT_LABELS_DE`), K-Faktoren, ELO-Bereich, Level-Grenzen, Mindestlängen, Alter für die Elternzustimmung, Team-/Einzelsportarten (aus `DEFAULT_SPORTS` über `sportSupportsResults`), Speicherschlüssel des Browsers (`THEME_STORAGE_KEY`, `ONBOARDING_STORAGE_KEY`). Beispiele (Aufstieg, ELO 1500 gegen 1500) werden mit `applyLevelVerdict`/`rateEloGame` berechnet.
- Ändert sich Verhalten (Ranking, Fristen, gespeicherte Daten, neue Browser-Speicherung, neue Empfänger), müssen FAQ und Datenschutzerklärung im selben Zug angepasst werden.
- **Die Datenschutzerklärung ist ein ENTWURF**: Hinweiskasten über `SHOW_DRAFT_NOTICE`/`DRAFT_NOTICE_TEXT` in `features/legal/draftNoticeConfig.ts`, Platzhalter in eckigen Klammern (`<Placeholder>`) für Verantwortliche, Hosting, E-Mail-Dienst, Logdateien u. a. Keine echten Personen- oder Kontaktdaten eintragen. Vor der Veröffentlichung rechtlich prüfen lassen, Platzhalter ergänzen, dann den Hinweiskasten entfernen. Impressum und Nutzungsbedingungen gibt es noch nicht.

## Animationen (`apps/web`)

- Nur GSAP, ausschließlich über `useMotion` (`src/lib/motion/matchMedia.ts`; kapselt `useGSAP` + `gsap.matchMedia()` mit `(prefers-reduced-motion: reduce)` / `no-preference`). Import immer aus `src/lib/motion` (`gsap`, `useGSAP`, `Observer`, `DURATION`, `EASE`, `DISTANCE`, `STAGGER`); Plugins nur dort registrieren (`gsap.ts`).
- Regeln: Animation immer in `useMotion`/`useGSAP` mit `scope` (Cleanup und Revert automatisch, `revertOnUpdate` ist Standard); nur `transform` (x, y, scale, rotation) und `opacity`/`autoAlpha`, nie Layout-Eigenschaften; Dauer Standard <= 0.3 s, große Übergänge <= 0.5 s; bei reduzierter Bewegung (`reduced` im Callback) keine Bewegung, Zustand sofort; nie die Bedienung verzögern (ein Klick beendet laufende Animationen, Revert springt in den natürlichen Zustand); Inhalte ohne JS sichtbar (`from`/`fromTo`, nichts per CSS dauerhaft verstecken); `will-change` nur gezielt und wieder entfernen; keine `@keyframes`, keine andere Animationsbibliothek.
- Lag-Smoothing ist aus (`gsap.ticker.lagSmoothing(0)` in `gsap.ts`), damit Inhalte auch bei gedrosselter Bildrate nach echter Zeit erscheinen.
- Tests: `test-setup.ts` stellt `matchMedia` bereit (Standard: volle Bewegung), `setReducedMotion(true)` aus `src/test/matchMedia.ts` schaltet um. Bei voller Bewegung stehen Elemente kurz auf `opacity: 0`: dann `toBeInTheDocument` statt `toBeVisible` prüfen, keine Zeiten abwarten.
- React Bits: Ordner `src/components/reactbits/` (Herkunft, Lizenz, Anpassungen, verworfene Komponenten in dessen `README.md`). Nur über den Skill `react-bits` mit `rb-add.mjs`, absolutem `--dest`, Variante `TS-TW`, ohne `--install`; nie aus dem Gedächtnis; kein Zusatzpaket außer `gsap`/`@gsap/react` (sonst GSAP-Eigenlösung); jede Anpassung im Dateikopf kommentieren; nur wenige, gezielt gewählte Komponenten (aktuell `ShapeGrid`, `SplitText`).
- Wiederverwendbar: `RankTransition` (bekommt ein `LevelVerdictResult`; Live-Region mit „Anfänger 10 → Fortgeschritten 1 (Aufstieg)“; zum erneuten Abspielen neuen `key` setzen), `EloTransition`, `AnimatedNumber` (alle in `components/ranking/`).

## Karte (`apps/web/src/features/map`, Seite `pages/MapPage.tsx`, Detail `pages/VenueDetailPage.tsx`)

- **API-Vertrag** (zod-Schemas, Typen, `formatDistance`, Pfade): `packages/shared/src/dto/` (`SportDto`, `VenueListItemDto`, `VenueDetailDto`, `venueQuerySchema`, `VENUE_API_PATHS`). Endpunkte: `GET /api/v1/sports`, `GET /api/v1/venues` (alle Treffer ohne Paging; Filter als Query-String, Wire-Format in `venueQueryToParams`/`parseVenueQueryParams`), `GET /api/v1/venues/:id`. Gast-Sicht (E8): keine Personen, Spielzeiten, Wartelisten. Das Backend (3.1) nutzt dieselben Schemas.
- **Datenzugriff**: `features/map/api/hooks.ts` (`useSports`, `useVenues`, `useVenue`; TanStack Query + `apiFetch`, Antworten per zod geprüft).
- **Style-URLs nur per Konfiguration**: `VITE_MAP_STYLE_URL` (hell), optional `VITE_MAP_STYLE_URL_DARK`; ohne URL zeigt die Karte einen Hinweis, die Liste bleibt nutzbar. Entwicklung: `apps/web/.env.development` (OpenFreeMap, ohne Schlüssel). `pmtiles://` ist als Protokoll registriert (eigener Kachelserver später nur per URL). Cluster-Zahlen nutzen die Schrift „Noto Sans Regular“ aus dem Style (Glyphen).
- **Entwicklungs-Fixture**: `VITE_USE_FIXTURES=true` (nur in Entwicklungsbuilds, steht in `.env.development`) liefert Sportarten und Testorte aus `src/dev/fixtures/` (dynamischer Import, nicht im Produktions-Bundle). Mit Backend: Variable auf `false` setzen bzw. entfernen, mehr ist im Frontend nicht nötig.
- **Standort** nur im Speicher (`LocationContext`), erst nach Erklär-Dialog; nie in `localStorage` oder URL. Filter (außer Entfernung) stehen in der URL (`sport`, `bezirk`, `q`, `zeit`, `ansicht`).
- MapLibre ist ein eigener, lazy geladener Chunk (`MapView.tsx`); Tests ersetzen `MapView` durch einen Stellvertreter (WebGL fehlt in jsdom). Der Maplibre-Worker kommt über `setWorkerUrl(...?url)` (sonst bricht er mit Vite-Dep-Optimierung).

## Import der Spielorte (`apps/api/src/import`)

Datenbankunabhängiger Import der fixen Spielorte aus OGD Wien (WFS, CC BY 4.0) und OpenStreetMap (Overpass, ODbL). Quellen, Layer, Regeln, Lücken und offene Punkte für den DB-Import: `docs/datenquellen.md`.

- Start (im Projektordner): `npm run import:venues:fetch`; `-- --offline` nutzt vorhandene Rohdaten aus `data/import/raw/`, `-- --max-distance <m>` ändert den Dubletten-Abstand (Standard 30 m). Der Befehl baut vorher `@gameradar/shared` und die API und startet `apps/api/dist/import/cli.js`.
- Ergebnis in `data/import/` (nicht versioniert): `venues.normalized.json`, `report.md`, `districts.geojson`, `vienna-boundary.geojson`, `raw/`. Das Laden nach PostGIS ist ein eigener Task.
- Aufbau: reine Funktionen (`geo`, `sports`, `naming`, `ogd`, `osm`, `districts`, `dedupe`, `pipeline`, `report`) getrennt von Netzwerk (`fetch`, `raw-store`) und Dateiausgabe (`output`, `cli`). Tests `*.spec.ts` mit kleinen echten Ausschnitten in `__fixtures__/` (Lizenzhinweis in deren `README.md`).
- Regeln: Abrufe nur mit generischem `User-Agent`, je Quelle ein Abruf, ein Wiederholungsversuch, Abbruch bei Antworten über 10 MB (nicht umgehen). Nur Pakete aus der freigegebenen Liste (kein turf/proj4/osmtogeojson). Rohdaten und Ausgabe nie versionieren.
- Namensnennung bei Anzeige der Daten: „Datenquelle: Stadt Wien – data.wien.gv.at“ und „© OpenStreetMap-Mitwirkende“.

## graphify

Der Wissensgraph liegt in `graphify-out/` (versioniert). Bei Codebase-Fragen zuerst dort nachsehen. Ohne LLM und ohne API-Key.

- `graphify.exe` wird von Windows blockiert (nicht umgehen). Immer das venv-Python verwenden: `G:\Claude\Tools\graphify-venv\Scripts\python.exe`.
- Abfrage (im Projektordner): `G:\Claude\Tools\graphify-venv\Scripts\python.exe -m graphify query "<Frage>" --budget 1500`. Weiter: `... -m graphify path "A" "B"` bzw. `... -m graphify explain "X"`.
- Update nach jeder Phase oder größeren Änderung (ein Aufruf): `G:\Claude\Tools\graphify-venv\Scripts\python.exe scripts\graphify\update_graph.py`
  Erkennt geänderte und gelöschte Dateien (Manifest), extrahiert Code per AST, Docker-, Compose- und Workflow-Dateien sowie Markdown strukturell, baut die Cluster neu und schreibt `GRAPH_REPORT.md` und `graph.html`. Ein zweiter Lauf ohne Änderungen ändert die Knotenzahl nicht.
- Grenze: Dokumente mit LLM-Konzeptknoten (aktuell `CLAUDE.md`, `README.md`, `docs/PLAN.md`) werden nicht neu extrahiert; das Skript meldet sie als `STALE`. Eine semantische Aktualisierung braucht `GEMINI_API_KEY` über den graphify-Skill. Nicht aufgenommen: `node_modules`, `dist`, `coverage`, `.git`, `package-lock.json`, `graphify-out`, `data`.
