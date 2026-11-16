# Ranking-Logik

Umsetzung: `packages/shared/src/domain/ranking/` (reine Funktionen, exportiert über `@gameradar/shared`).
Grundlage: SRS FA-17 bis FA-20, TS-09, TS-09a; Entscheidungen E1, E3, E5, E13, E16 in `docs/PLAN.md`.

## A) Wann wird gewertet? (`determineRatingEligibility`)

Eine Wertung gibt es nur, wenn alle drei Bedingungen erfüllt sind (Prüfreihenfolge = Grund-Code):

1. Sportart hat `mode = SOLO` – sonst `TEAM_SPORT` (Teamsportarten behalten das Level aus der Einstufung, E1).
2. Ergebnis ist von beiden Seiten bestätigt (nicht offen, nicht strittig) – sonst `RESULT_NOT_CONFIRMED`.
3. Beide Personen sind in der Sportart eingestuft – sonst `PLAYER_NOT_PLACED` (E5).

Dann: `scaleType = LEVEL` → `LEVEL_RATING` (gegenseitige Bewertung), `scaleType = ELO` → `ELO_UPDATE`
(automatische Berechnung, keine Bewertung). Bestätigte Spiele zählen unabhängig davon für Historie und Statistik.

## B) Level-Skala (`applyLevelVerdict`)

4 Stufen `BEGINNER < ADVANCED < VERY_GOOD < PRO` mit je Level 1–10 ergeben 40 Ränge, intern als Index 1–40
(Index = Stufenposition 0–3 · 10 + Level). Urteil des Gegners: „zu niedrig“ (`TOO_LOW`) +1, „passend“ (`FITTING`) ±0,
„zu hoch“ (`TOO_HIGH`) −1 Rang. Level 10 + 1 → Level 1 der nächsten Stufe, Level 1 − 1 → Level 10 der Stufe darunter
(Flag `tierChanged`, `tierChange = PROMOTION/DEMOTION`). An den Grenzen Anfänger 1 und Profi 10 bleibt der Rang
gleich (Flag `clampedAtBoundary`). Nach angenommener Einstufung startet man in Level 1 der Stufe (`initialRankForTier`).

Beispiel: Anfänger 10 + „zu niedrig“ → Index 10 + 1 = 11 → Fortgeschritten 1 (Aufstieg). Profi 10 + „zu niedrig“ → bleibt.

## C) Schach-ELO (`rateEloGame`)

- Erwartungswert: `E_A = 1 / (1 + 10^((R_B − R_A) / 400))`, `E_B = 1 − E_A`.
- Punkte: Sieg `S = 1`, Unentschieden `0,5`, Niederlage `0`.
- K-Faktor je Person (E13): 32, solange die Person weniger als 30 gewertete Spiele hat (Spiele 1–30), danach 16.
- Zählung (E16, Entscheidung des Managers): Gezählt werden nur die ELO-gewerteten Spiele der Person in dieser
  Sportart (bestätigt, beide eingestuft). Ungewertete Spiele zählen nicht. Ein gewertetes Spiel zählt auch dann, wenn
  die Änderung bei 100/3000 gekappt wurde. Bei einer vom Admin neu vergebenen Start-ELO läuft der Zähler weiter.
- Neue ELO: `R' = R + rund(K · (S − E))`, danach begrenzt auf 100–3000 (Flags `clamped`, `clampedAt`).

**Rundung:** kaufmännisch symmetrisch („halb von null weg“), angewendet auf die Änderung. `Math.round` würde −2,5 zu −2
runden, +2,5 aber zu +3; dann wäre die Änderung der verlierenden Person nicht das Spiegelbild der gewinnenden. Mit
symmetrischer Rundung gilt bei gleichem K-Faktor: Summe der Änderungen = 0 (außer bei Kappung). Bei verschiedenen
K-Faktoren ist die Summe gewollt ungleich 0. Praktisch tritt kein exakter Halbwert auf (geprüft für alle Differenzen
−2900 bis +2900; knappster Fall 11,50011), die Wahl ist also nur eine Absicherung.

Beispiel TS-09a: 1500 gegen 1500, beide K = 32, A gewinnt: `E = 0,5`, Änderung `32 · (1 − 0,5) = +16` → 1516 und 1484.
Beispiel Favorit: 1800 gewinnt gegen 1400 (K = 32): `E = 1 / (1 + 10^−1) ≈ 0,909`, `32 · 0,091 ≈ 2,9` → +3 / −3.

## Pflichten des Backends

- Jedes Spiel genau einmal werten: Markierung „gewertet“ und Update in einer Transaktion; Unique-Constraint auf
  Spiel + bewertende Person.
- Die Zeilen beider Personen sperren und Spiele in der Reihenfolge der Bestätigung verarbeiten (Level-Grenzen machen
  das Ergebnis reihenfolgeabhängig).
- A ≠ B, keine Selbstbewertung, nur Beteiligte des Spiels dürfen bewerten (die Ranking-Funktionen kennen keine IDs).
- Immer zuerst `determineRatingEligibility` aufrufen und nur nach `kind` verzweigen: nie `applyLevelVerdict` für
  ELO-Sportarten und nie `rateEloGame` für Level-Sportarten.
- Jede Änderung protokollieren (Spiel, Bewertung, alt, neu), auch `FITTING` und gekappte Änderungen.
- `RankingError` ist ein Serverfehler (HTTP 500), erkannt über `isRankingError` (funktioniert auch über ESM/CJS
  hinweg).

## Fehler

Ungültige Eingaben (Level 0/11/5,5, unbekannte Stufe/Bewertung, ELO außerhalb 100–3000 oder nicht ganzzahlig,
negative Spielanzahl …) lösen `RankingError` mit maschinenlesbarem `code` aus; es wird nie still weitergerechnet.
Nur eigene Eigenschaften werden akzeptiert, jedes Feld wird genau einmal gelesen. Nutzereingaben prüfen vorher
die zod-Schemas.
