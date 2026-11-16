# GameRadar

GameRadar ist eine Web-App (PWA), mit der man in Wien Spielorte findet und sich zum Spielen verabredet.
Dieses Repository enthält aktuell nur das Grundgerüst (Monorepo, noch keine Fachfunktionen).

## Voraussetzungen

- Node.js 24 (siehe `.nvmrc`), npm 11
- Docker mit Docker Compose v2 (Docker Desktop) für Datenbank, Kachelserver, Mail-Testserver und den Betrieb

## Start

```bash
npm install        # bei exFAT-Laufwerken ohne Symlinks: npm run install:exfat (siehe CLAUDE.md)
npm run dev        # Web: http://localhost:5173, API: http://localhost:3000/api/v1/health
```

Weitere Befehle: `npm run lint`, `npm run typecheck`, `npm run build`, `npm test`, `npm run format`.

## Start mit Docker Compose

Dienste: `web` (nginx: Web-App + Proxy für `/api/`, `/socket.io/`, `/tiles/`), `api`, `db` (PostgreSQL 17 + PostGIS 3.5), `tiles` (Kachelserver). Nur `web` veröffentlicht einen Port; `db` und `api` sind nur intern erreichbar.

### Produktion (produktionsnah)

```bash
cp .env.example .env     # Platzhalter ersetzen: POSTGRES_PASSWORD, JWT_*_SECRET, WEB_ORIGIN, ...
docker compose up -d --build
# Aufruf: http://localhost:8080   (Port per WEB_PORT in .env)
```

- Daten liegen in den Named Volumes `db_data` (Datenbank) und `uploads` (Profilbilder).
- `POSTGRES_*` wirkt nur beim ersten Start mit leerem Volume. Die API erhält `DATABASE_URL` in Compose automatisch mit Host `db`.
- Kacheln: PMTiles-Datei in `data/tiles/` legen (wird nicht versioniert), sie ist unter `/tiles/<datei>.pmtiles` erreichbar.
- Logs: `docker compose logs -f api`; Stoppen: `docker compose down` (Volumes bleiben erhalten).

### Entwicklung

```bash
cp .env.example .env
docker compose -f docker-compose.dev.yml up -d   # db :5432, Kacheln :8081, Mailpit SMTP :1025 / UI http://localhost:8025
npm run dev                                      # Web :5173, API :3000 laufen direkt auf dem Rechner
```

Alle Ports der Entwicklungs-Compose-Datei sind nur an `127.0.0.1` gebunden. In der lokalen `DATABASE_URL` ist der Host `localhost`.

## HTTPS

Die Container sprechen intern nur HTTP. TLS endet an einem vorgeschalteten Reverse Proxy (z. B. Caddy oder Traefik) oder beim Hoster, der an `web` (Port `WEB_PORT`) weiterleitet. Dafür nötig:

- WebSocket-Upgrade für `/socket.io/` durchreichen (Caddy und Traefik tun das standardmäßig).
- Die Header `Host`, `X-Forwarded-For` und `X-Forwarded-Proto: https` setzen; der interne nginx reicht sie an die API weiter.
- `WEB_ORIGIN` auf die öffentliche `https://`-Adresse setzen (CORS, Cookies).
- `Strict-Transport-Security` am TLS-Proxy setzen (Vorschlag in `docker/web/security-headers.conf`).
- Den Port `WEB_PORT` nicht öffentlich freigeben, sondern nur dem Proxy zugänglich machen (z. B. `127.0.0.1:8080:8080` in einer Compose-Override-Datei).

## Weiteres

- Verbindliche Entscheidungen und Plan: `docs/PLAN.md`
- Anforderungen: `docs/srs/SRS_GameRadar_v0.04.txt`
- CI/CD: `.github/workflows/ci.yml` (Prüfungen und Image-Build bei Push/Pull Request), `deploy.yml` (manuell: Images nach GHCR, optionaler SSH-Deploy)
