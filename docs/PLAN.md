# GameRadar – Umsetzungsplan und verbindliche Entscheidungen

Stand: 2026-11-16. Grundlage: SRS v0.04 (`docs/srs/SRS_GameRadar_v0.04.txt`).
Diese Datei pflegt der Manager (Orchestrator). Subagents lesen sie, ändern sie aber nicht.

## 1. Freigegebene Entscheidungen (gehen dem SRS vor)

| Nr. | Thema | Entscheidung |
|---|---|---|
| E1 | Ranking bei Teamsportarten | Teamsportarten (Basketball, Fußball, Volleyball, Frisbee) zeigen nur das Level aus der geprüften Einstufungsanfrage. Kein Ergebnis, keine Gegner-Bewertung. Nur Admins ändern das Level. Weicht von FA-19 ab. |
| E2 | Ranking bei Einzelsportarten | Einzelsportarten mit Level (Tischtennis u. ä.): Spiel 1 gegen 1 aus angenommener Einladung, danach Ergebnis, Bestätigung, gegenseitige Bewertung (+1 / ±0 / −1). Schach: 1 gegen 1 mit ELO. |
| E3 | Sportart-Merkmal | Jede Sportart hat `scaleType` (`LEVEL` oder `ELO`) und `mode` (`SOLO` oder `TEAM`). Beides pflegt der Admin. Ergebnis/Bewertung nur bei `SOLO`. |
| E4 | Zustimmung der Eltern | Vorerst Checkbox bei der Registrierung („Meine Eltern haben zugestimmt“). Pflicht, wenn `aktuelles Jahr − Geburtsjahr <= 14`. Architektur so, dass später ein E-Mail-Link ergänzt werden kann. |
| E5 | Nicht eingestufte Personen | Bestätigte Spiele zählen für Historie/Statistik. Level-Bewertung bzw. ELO-Änderung nur, wenn beide Personen in der Sportart eingestuft sind. |
| E6 | Strittig | Die Gegenseite kann das eingetragene Ergebnis bestätigen oder ein anderes angeben. Ein anderes Ergebnis setzt den Status „strittig“; strittige Spiele zählen nicht. |
| E7 | Einstufung „anpassen“ | Admin wählt eine andere Stufe (Start immer Level 1) bzw. eine andere Start-ELO. Nach Ablehnung ist eine neue Anfrage möglich. |
| E8 | Gäste | Gäste sehen Karte, fixe Orte und Events (Titel, Sportart, Zeit), aber keine Personen, Spielzeiten oder Wartelisten. |
| E9 | Orte für Einzelsportarten | Import holt zusätzlich Tischtennis- und Schachtische aus OSM. |
| E10 | Warteliste | Namen und Level sehen nur Personen, die selbst auf dieser Warteliste stehen; alle anderen Angemeldeten sehen nur die Anzahl. |
| E11 | Auffällige Muster | Viele bestätigte Spiele desselben Paars in kurzer Zeit werden für Admins markiert, nicht automatisch gesperrt. Schwelle per Konfiguration. |
| E12 | Zeiten | Speicherung als `timestamptz` (UTC), Anzeige in Europe/Vienna. |
| E13 | ELO | Jede Person rechnet mit ihrem eigenen K-Faktor (32 für die ersten 30 Spiele, danach 16), Ergebnis auf ganze Zahl gerundet. Bereich 100–3000. |
| E14 | Datenbank-Umgebung | Geändert am 2026-11-16: PostgreSQL 17 + PostGIS NATIV unter Windows (installiert der Nutzer), statt Docker. Entwicklungs-DB `gameradar`, Test-DB `gameradar_test`, Rolle `gameradar`, Erweiterungen `postgis` und `citext` legt der Nutzer als Superuser an. Zugang nur über `.env` (`DATABASE_URL`, `TEST_DATABASE_URL`). Folgen: Docker Compose, Dockerfiles, Kachelserver/PMTiles und Mailpit bleiben ungetestet (Task 0.3, 3.3); in der Entwicklung Kacheln über die freie Kachelquelle, E-Mails über einen Datei-/Log-Transport. Das muss im Abschlussbericht stehen. |
| E16 | K-Faktor-Zähler (Annahme des Managers, Bestätigung des Nutzers offen) | Für „die ersten 30 Spiele“ zählen nur ELO-gewertete Spiele einer Person in der Sportart (bestätigt, beide eingestuft), auch wenn die Änderung bei 100/3000 gekappt wurde. Bei einer vom Admin neu vergebenen Start-ELO läuft der Zähler weiter. |
| E17 | Standort und Entfernung (OFFEN, Nutzer entscheidet) | Derzeit sendet das Frontend den Standort auf 4 Nachkommastellen (~11 m) gerundet als Query-Parameter `near` an `GET /venues`. Empfehlung des Managers: Entfernung und Umkreisfilter im Browser berechnen (alle Orte werden ohnehin geladen), der Standort verlässt das Gerät nicht; `near`/`radiusMeters` aus dem Frontend-Aufruf entfernen, FAQ und Datenschutz anpassen. Alternative: serverseitige Umkreissuche behalten, dann auf 3 Nachkommastellen runden, per POST-Body senden und Query-Strings nicht protokollieren. Bis zur Entscheidung nichts am Backend-Vertrag ändern. |
| E15 | Kann-Kriterien | Werden nicht umgesetzt. Season Pass: Architektur offenhalten (zentrale Berechtigungsprüfung), keine Bezahllogik. |

## 2. Architektur und Konventionen

- Monorepo mit npm-Workspaces: `apps/web` (React + TS + Vite, PWA), `apps/api` (NestJS + TS), `packages/shared` (Typen, Prüfregeln, reine Ranking-Logik), `e2e` (Playwright), `scripts`, `docker`, `docs`.
- Paketname der gemeinsamen Bibliothek: `@gameradar/shared`.
- Oberfläche Deutsch. Code, Kommentare, Bezeichner, Tabellen- und Spaltennamen Englisch.
- REST unter `/api/v1`, Swagger unter `/api/docs`. Socket.IO für Chat und Echtzeit.
- Datenbank PostgreSQL + PostGIS über TypeORM, nur Migrationen (`synchronize: false`), Tabellen in `snake_case`.
- Prüfregeln (SRS 4.2.5) als zod-Schemas in `@gameradar/shared`, im Frontend und Backend verwendet.
- Stufen im Code: `BEGINNER`, `ADVANCED`, `VERY_GOOD`, `PRO` (Anzeige: Anfänger, Fortgeschritten, Sehr gut, Profi), je Level 1–10.
- Auth: Access-JWT (kurzlebig, nur im Speicher), Refresh-Token als httpOnly-Cookie mit Rotation, in der DB nur als Hash.
- Passwort-Hash: Argon2; falls Smart App Control das native Modul blockiert: `bcryptjs`.
- Kachelquelle nur als Style-URL in der Konfiguration.
- Animationen ausschließlich GSAP über `useGSAP`, nur `transform`/`opacity`, `prefers-reduced-motion` über `gsap.matchMedia`.
- React-Bits-Komponenten nur über den Skill mit `--dest`, keine Installationen ohne Rückfrage.
- Tests: Jest (API), Vitest (Web und Shared), Playwright (E2E, installierter Edge-Browser). TS-01 bis TS-11 müssen als Tests existieren.
- Secrets nur in `.env` (nicht im Repo), Vorlage `.env.example`. Testzugangsdaten nur in Seed-/Beispieldateien.
- Commits macht der Manager nach der Prüfung (Conventional Commits). Subagents committen nicht, außer es steht im Briefing.
- Neue Pakete außerhalb der freigegebenen Liste nur nach Rückfrage beim Nutzer.

### Freigegebene Pakete

Backend: NestJS, TypeORM, `pg`, `zod`, `@nestjs/swagger`, `@nestjs/throttler`, `helmet`, `@nestjs/schedule`, `@nestjs/jwt`, `@nestjs/config`, `google-auth-library`, `nodemailer`, `web-push`, `sharp`, `socket.io`, `argon2` (Fallback `bcryptjs`), `cookie-parser`, `supertest`, Jest.
Frontend: React, Vite, `vite-plugin-pwa`, `maplibre-gl`, `pmtiles`, `react-router`, `@tanstack/react-query`, Tailwind CSS, `lucide-react`, `gsap`, `@gsap/react`, `socket.io-client`, `zod`, Vitest, Testing Library.
Werkzeuge: TypeScript, ESLint, Prettier, Playwright.

## 3. Phasen

| Nr. | Task | Modell | Status |
|---|---|---|---|
| 0.1 | Monorepo-Gerüst, Linter, Git, `.env.example`, Projekt-CLAUDE.md | sonnet | erledigt (d887441) |
| 0.2 | Probe native Module und Playwright unter Smart App Control | haiku | erledigt (alles läuft) |
| 0.3 | Docker Compose, Dockerfiles, GitHub-Actions-CI | sonnet | geschrieben und statisch geprüft; Test mit Docker OFFEN (Prüfliste unten) |
| 0.4 | Eintrag in `G:\Claude\CLAUDE.md`, erster graphify-Graph | haiku | erledigt |
| 1.1 | Gemeinsame Typen und Prüfregeln | sonnet | erledigt (41c33c6) |
| 1.2 | Reine Ranking-Logik (Level, ELO), TS-09, TS-09a | opus + Review opus | erledigt |
| 1.3 | Schema, Migrationen, Seed | sonnet | offen (braucht Docker) |
| 1.4a | Import OGD Wien / OSM ohne DB: Abruf, Normalisierung, Bezirkszuordnung, Dubletten, Bericht | sonnet | erledigt |
| 1.4b | Laden der normalisierten Orte, Bezirks- und Landesgrenze nach PostGIS; periodischer Abgleich über `sourceRefs` | sonnet | offen (braucht Docker) |
| 2.1 | API Auth | opus + Review opus | offen |
| 2.2 | API Profil, Foto, Konto löschen | sonnet | offen |
| 2.3a | Web App-Rahmen, Designsystem, Navigation, Grund-Komponenten | sonnet | erledigt |
| 2.3b | Web Anmelde-, Registrier- und Profilseiten (braucht API-Vertrag aus 2.1/2.2) | sonnet | offen |
| 2.4 | Web Onboarding, GSAP-Grundlage, RankTransition | sonnet | erledigt |
| 3.1 | API Orte, Filter, Gast-Sicht, Lieblingsplätze | sonnet | offen |
| 3.2 | Web Karte, Filter, Suche, Liste, Vorschaukarte, Detailseite (Gast); API-Vertrag in `packages/shared/src/dto` | sonnet | erledigt (gegen Entwicklungs-Fixture; Lieblingsplätze folgen mit 3.1/Auth) |
| 3.3 | PMTiles Wien, Kachelserver | sonnet | offen |
| 4.1 | API Spielzeiten | sonnet | offen |
| 4.2 | API Warteliste, Einladungen, vereinbartes Spiel | sonnet | offen |
| 4.3 | Echtzeit-Gateway | opus | offen |
| 4.4 | Web Bottom Sheet, Einladungsablauf, Meine Spiele | sonnet | offen |
| 5.1 | API Chat, Blockieren, Melden | sonnet + Review opus | offen |
| 5.2 | Web Chat | sonnet | offen |
| 6.1 | API Events | sonnet | offen |
| 6.2 | Web Events | sonnet | offen |
| 7.1 | API Ergebnis | opus | offen |
| 7.2 | API Ranking, Einstufung, Manipulationsschutz | opus | offen |
| 7.3 | Review 7.1 + 7.2 | opus (zweiter Agent) | offen |
| 7.4 | Web Ergebnis, Bewertung, Level-Anzeige | sonnet | offen |
| 8.1 | API Admin | sonnet + Review opus | offen |
| 8.2 | Web Admin | sonnet | offen |
| 9.1 | Web Push, E-Mail-Fallback | sonnet | offen |
| 9.2 | PWA, Cache | sonnet | offen |
| 9.3 | Level-Filter, Orte vorschlagen, Statistik | sonnet | offen |
| 10.5a | Web: Hilfe-/FAQ-Seite, Datenschutzerklärung (Entwurf), Datenquellen-Abschnitt | sonnet | erledigt (rechtliche Prüfung und Platzhalter offen; Impressum/Nutzungsbedingungen nicht beauftragt) |
| 10.1 | Playwright TS-01 bis TS-11 | sonnet | offen |
| 10.2 | Abdeckung Geschäftslogik ≥ 70 % | sonnet | offen |
| 10.3 | Sicherheitsprüfung OWASP | opus | offen |
| 10.4 | Barrierefreiheit WCAG 2.1 AA | sonnet | offen |
| 10.5 | Doku, FA-Matrix, Abschlussbericht | haiku | offen |

## 4. Modell-Protokoll (für den Abschlussbericht)

| Task | Modell | Ergebnis der Prüfung |
|---|---|---|
| 0.1 | sonnet | Lint, Typecheck, Build, Tests (3 Suiten) vom Manager selbst ausgeführt: grün. Commit d887441. |
| 0.2 | haiku | Manager hat alle vier Probeskripte selbst erneut ausgeführt: argon2, sharp, bcryptjs, Playwright mit Edge laufen. Entscheidung: Argon2, sharp, Edge-Kanal. |
| 0.4 | haiku (2 Agents) | Eintrag in `G:\Claude\CLAUDE.md` per Grep geprüft. Graph: 353 Knoten, 417 Kanten, Testabfrage vom Manager ausgeführt. |
| 1.1 | sonnet | Manager: Lint, Typecheck, Build, Format, 105 Tests grün, 100 % Zeilen; drei Schemas gelesen. |
| 1.2 | opus (Autor) + opus (Review) | Review: 101 Mio. ELO-Fälle und 240 Level-Fälle gegen unabhängige Referenz ohne Abweichung; 0 kritisch, 3 mittel, 5 niedrig. Auflagen 1–6 nachgebessert. Manager: 319 Tests grün, Befunde 1, 4, 5 nachgestellt und als behoben bestätigt, TS-09/TS-09a einzeln grün. |
| 0.3 | sonnet | Manager: YAML lädt, nur `web` veröffentlicht einen Port, `db` nur im Netz `backend`, alle Compose-Variablen in `.env.example`, kein Klartext-Secret, Format grün; Compose-Datei und API-Dockerfile gelesen. NICHT geprüft (kein Docker): Image-Tags, Builds, nginx-Start, Healthchecks, Workflows auf GitHub. |
| 2.3a | sonnet | Manager: Lint, Typecheck, Build, Format grün; 61 Web-Tests + 319 Shared-Tests grün; keine externen Hosts im Build. Browser: Handy 375 px (Navigation fix unten, 5 Einträge je 68 px hoch, kein Querscrollen), Desktop 1280 px (linke Schiene 256 px), hell/dunkel folgt dem System, Umschalter Hell/System setzt `data-theme` und `localStorage`, keine Konsolenfehler. |
| 2.4 | sonnet | Manager: 97 Web-Tests grün, Build grün, GSAP nicht im Haupt-Bundle; per Grep: alle GSAP-Aufrufe über `useMotion`/`useGSAP` + `gsap.matchMedia`, keine Layout-Eigenschaften, keine Keyframes. Browser (375 px, dunkel): Erststart-Umleitung, Pfeiltasten, Fokus auf Überschrift, Rang-Demo mit Live-Region, Esc. Befund des Managers: bei ~1 Bild/s blieb Inhalt sekundenlang unsichtbar → nachgebessert (`lagSmoothing(0)`), nachgemessen: nach 1,5 s 0 verdeckte Elemente. React Bits: ShapeGrid, SplitText; Counter/CountUp verworfen (brauchen `motion`). Wischen auf Touch ungeprüft. |
| 3.2 | sonnet | Manager: 167 Web-Tests + 349 Shared-Tests grün, Build grün, im dist weder „Testplatz“ noch Kachel-URL, keine festen externen URLs im Code. Browser (375 px): Karte mit Kacheln, Clustern, Markern; Sportfilter (9 Orte, URL `?sport=basketball`); Liste; Filter-Dialog (Fokus, Esc, Fokus-Rückkehr); Detailseite als Gast ohne Spielzeiten (TS-02); frischer Tab ohne Konsolenfehler. Befunde des Managers: Attribution im dunklen Design unlesbar → behoben und nachgemessen (`rgb(157,176,204)` auf `rgb(14,23,41)`); Kartenstil bei Systemwechsel → Hook gehärtet, nachgestellt: dunkler Stil lädt ohne Neuladen. Nicht geprüft: echte Standortfreigabe, Touch-Gesten, Screenreader. |
| 1.4a | sonnet | Manager: 98 API-Tests grün, Lint/Typecheck/Build/Format grün; Offline-Lauf selbst zweimal ausgeführt: 1385 Orte, identische Ausgabe, eindeutige IDs, alle 23 Bezirke, alle Koordinaten in Wien, `data/import` unversioniert, generischer User-Agent. Abweichung des Agents: zwei volle Abrufläufe statt einem (Overpass 2×). Datenlage: Fußball 832, Basketball 546, Tischtennis 375, Volleyball 282, Schach 21, Frisbee 0; ~70 % erzeugte Allgemeinnamen, ~73 % ohne Adresse. |
| 10.5a | sonnet | Manager: 194 Web-Tests grün, Build grün, beide Seiten eigene Chunks, keine E-Mail-Adressen/Namen in den Texten (Grep). Browser (375 px): `/hilfe` mit 7 Abschnitten und 30 aufklappbaren Einträgen, `/datenschutz` mit Entwurfs-Hinweis, 13 Abschnitten und Platzhaltern, kein Querscrollen. Befund des Agents: Standort geht gerundet als `near`-Parameter an die API (siehe offene Entscheidung E17). |

### Offene Prüfliste für 0.3, sobald Docker installiert ist

1. `cp .env.example .env`, dann `docker compose config -q` und `docker compose -f docker-compose.dev.yml config -q`
2. Image-Tags ziehen: `postgis/postgis:17-3.5`, `nginxinc/nginx-unprivileged:stable-alpine`, `axllent/mailpit:v1.27`, `node:24-slim`
3. `docker build -f docker/api/Dockerfile -t gameradar-api .` und `docker build -f docker/web/Dockerfile -t gameradar-web .`
4. `docker run --rm gameradar-web nginx -t`
5. `docker compose up -d --build`, `docker compose ps` (alle healthy), `curl -i http://localhost:8080/api/v1/health`, `\dx` in der DB (postgis, citext)
6. Header, SPA-Fallback, Range-Anfrage an `/tiles/`, Rechte auf `/data/uploads`

Offene Folgepunkte aus 0.3: `trust proxy`, `helmet`, `cookie-parser`, Cookie `secure` (Task 2.1); Migrationen im Produktions-Image (Task 1.3); `UPLOAD_DIR` auswerten (Task 2.2); CSP festlegen (Task 10.3).

## 5. Befunde aus der Umsetzung (für alle Subagents verbindlich)

- **Ranking im Backend:** Pflichten stehen in `docs/ranking-logik.md` („Pflichten des Backends“). Nie eigene Level-/ELO-Rechnung schreiben, immer `@gameradar/shared` (`determineRatingEligibility`, `applyLevelVerdict`, `rateEloGame`).

- **graphify-Update (nach jeder Phase):** im Projektordner `G:\Claude\Tools\graphify-venv\Scripts\python.exe scripts\graphify\update_graph.py`. Code wird vollständig erfasst; Konzeptknoten aus Dokumenten (PLAN.md, CLAUDE.md) stammen aus dem Erstaufbau und werden nicht automatisch erneuert.
- **graphify:** `graphify.exe` wird blockiert. Abfrage im Projektordner mit `G:\Claude\Tools\graphify-venv\Scripts\python.exe -m graphify query "<Frage>" --budget 1500`. Vor dem Lesen vieler Dateien zuerst den Graph fragen.
- **Frontend:** Farben nur als Token in `apps/web/src/styles/tokens.css` (`light-dark()`), der Kontrast-Test parst diese Datei. Sportfarben nur als Füllung mit schwarzem/weißem Icon, nie als Textfarbe; Kartenmarker brauchen eine Kontur. `@testing-library/user-event` ist nicht freigegeben (Tests mit `fireEvent`). Das Inline-Theme-Skript in `index.html` braucht bei einer strikten CSP einen Hash.
- **API-Vertrag Orte/Sportarten:** `packages/shared/src/dto` ist verbindlich für Backend-Task 3.1 (`GET /sports`, `GET /venues`, `GET /venues/:id`; Query mit `parseVenueQueryParams` parsen; Zeitraum wirkt nur auf Events; `distanceMeters` nur mit `near`; keine Personen in der Gast-Sicht). Sobald die API steht: `VITE_USE_FIXTURES=false`.
- **Karte:** Style-URLs nur über `VITE_MAP_STYLE_URL` / `_DARK`. Der eigene Style (Task 3.3) braucht Glyphen „Noto Sans Regular“ und die ODbL-Attribution. CSP (10.3): `worker-src blob:`, `img-src data: blob:`, `connect-src` Kachel-URL. Standort nur über `LocationContext`, nie speichern.
- **Vorschau des Managers:** Dev-Server über die Einträge `gameradar-web` / `gameradar-api` in `G:\Claude\.claude\launch.json`. Die Vorschau rendert teils nur ~1 Bild/s; Messungen mit Wartezeit ≥ 10 s.
- **Dev-Server:** Vor dem Start prüfen, ob auf Port 5173 bzw. 3000 schon ein Server läuft, und diesen mitbenutzen. Selbst gestartete Server am Ende sicher beenden (Prozess prüfen, nicht nur annehmen).
- **Playwright:** nur `chromium.launch({ channel: 'msedge' })`, keine Browser herunterladen.

- **Laufwerk G: ist exFAT** (keine Symlinks/Junctions). Installation nur mit `npm run install:exfat`. Weitere Pakete: `NODE_OPTIONS="--require G:/Claude/Projekte/GameRadar/scripts/exfat-symlink-shim.cjs" npm i <paket> -w <workspace>`. Nach Änderungen an `packages/shared` zuerst `npm run build:shared`, sonst sehen Web und API den alten Stand.
- **NestJS 12 ist ESM-only.** `apps/api` ist `"type": "module"`, `module: NodeNext`, relative Importe mit `.js`-Endung. Jest läuft im ESM-Modus.
- **TypeScript ~6.0** (Vorgabe von `@nestjs/cli` 12).
- **Git:** Wegen exFAT meldet git „dubious ownership“. Befehle als `git -c safe.directory=G:/Claude/Projekte/GameRadar ...` ausführen. Globale Git-Konfiguration nicht ändern.
- **Smart App Control** kann unsignierte `.exe`/`.dll` blockieren. Nie umgehen, sondern melden.
