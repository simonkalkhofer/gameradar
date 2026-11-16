# GameRadar

GameRadar ist eine Web-App (PWA), mit der man in Wien Spielorte findet und sich zum Spielen verabredet.
Dieses Repository enthält aktuell nur das Grundgerüst (Monorepo, noch keine Fachfunktionen).

## Voraussetzungen

- Node.js 24 (siehe `.nvmrc`), npm 11
- Später für die Datenbank: Docker Desktop (Anleitung folgt)

## Start

```bash
npm install        # bei exFAT-Laufwerken ohne Symlinks: npm run install:exfat (siehe CLAUDE.md)
npm run dev        # Web: http://localhost:5173, API: http://localhost:3000/api/v1/health
```

Weitere Befehle: `npm run lint`, `npm run typecheck`, `npm run build`, `npm test`, `npm run format`.

## Weiteres

- Verbindliche Entscheidungen und Plan: `docs/PLAN.md`
- Anforderungen: `docs/srs/SRS_GameRadar_v0.04.txt`
- Docker-Anleitung (PostgreSQL + PostGIS): folgt mit Task 0.3
