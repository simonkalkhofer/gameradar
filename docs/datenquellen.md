# Datenquellen und Import der fixen Spielorte

Dieser Import erzeugt aus offenen Daten eine normalisierte JSON-Datei mit den fixen Spielorten (SRS FA-04, 2.3.4, E9). Er arbeitet ohne Datenbank; das Laden nach PostgreSQL/PostGIS ist ein eigener, späterer Task. Code: `apps/api/src/import/`.

## 1. Quellen

### OGD Wien (Lizenz CC BY 4.0)

WFS-Dienst `https://data.wien.gv.at/daten/geo` (GeoServer, Version 1.1.0). Abruf je Layer als GeoJSON in WGS84:

```
https://data.wien.gv.at/daten/geo?service=WFS&request=GetFeature&version=1.1.0
  &typeName=ogdwien:<LAYER>&outputFormat=json&srsName=EPSG:4326
```

| Layer                    | Inhalt                         | Verwendete Attribute                                                                   | Objekte (Abruf 2026-11-16) |
| ------------------------ | ------------------------------ | -------------------------------------------------------------------------------------- | -------------------------- |
| `ogdwien:SPIELPLATZPUNKTOGD` | Spielplätze (Punkte)       | `ANL_NAME` (Name), `BEZIRK`, `SPIELPLATZ_DETAIL` (Ausstattung/Sportarten), `TYP_DETAIL` | 774                        |
| `ogdwien:SPORTSTAETTENOGD`   | Sportstätten (Punkte)      | `KATEGORIE_TXT`, `SPORTSTAETTEN_ART`, `ADRESSE`, `FLAECHE`                              | 1543                       |
| `ogdwien:BEZIRKSGRENZEOGD`   | Bezirksgrenzen (Polygone)  | `BEZNR` (1–23), `NAMEK`, Geometrie                                                     | 23                         |
| `ogdwien:LANDESGRENZEOGD`    | Landesgrenze Wien (Polygon) | Geometrie                                                                              | 1                          |

Es gibt keinen eigenen OGD-Layer „Ballspielkäfige“. Die Käfige und Ballspielplätze stecken in `SPIELPLATZPUNKTOGD` (`TYP_DETAIL` enthält „Ballspielkäfig“ bzw. „Ballspielplatz“) und in `SPORTSTAETTENOGD` („polysportiver Hartplatz“). Der Layer `JGDANGEBOTOGD` (Kinder- und Jugendangebot) wurde geprüft, aber nicht verwendet: er beschreibt Betreuungsangebote, keine Spielflächen.

Namensnennung: **„Datenquelle: Stadt Wien – data.wien.gv.at“**

### OpenStreetMap (Lizenz ODbL 1.0)

Overpass API `https://overpass-api.de/api/interpreter`, **eine** zusammengefasste Abfrage (POST, Timeout 90 s):

```
[out:json][timeout:90];
area["ISO3166-2"="AT-9"]["boundary"="administrative"]->.a;
nwr["leisure"="pitch"]["sport"~"basketball|soccer|table_tennis|chess|volleyball|beachvolleyball"](area.a);
out center tags;
```

Abruf 2026-11-16: 1402 Objekte (1125 Wege, 275 Knoten, 2 Relationen), Datenstand der OSM-Basis laut Antwort 2026-11-16 21:41 UTC.

Namensnennung: **„© OpenStreetMap-Mitwirkende“** (sichtbar in der Karte und in den Nutzungsbedingungen; die Daten stehen unter ODbL, abgeleitete Datenbanken müssen unter ODbL bleiben).

### Abruf-Regeln

- `User-Agent: venue-import-script` (generisch, keine Projekt-, Personen- oder Kontaktangaben), keine Cookies, keine Zugangsdaten.
- Je Quelle genau ein Abruf (4 WFS-Layer + 1 Overpass-Abfrage); Timeout 60 s, bei Netzwerkfehler, Timeout, HTTP 429 oder 5xx **ein** Wiederholungsversuch, danach Abbruch mit klarer Meldung. Client-Fehler (z. B. 404) werden nicht wiederholt.
- Größenlimit 10 MB je Antwort. Wird es überschritten, bricht der Import ab (kein Umgehen). Größte Datei beim Abruf: 2,93 MB (Bezirksgrenzen).
- Rohdaten und Metadaten (Quelle, URL, Abrufzeit, Größe, Lizenz, Namensnennung) liegen in `data/import/raw/` (nicht versioniert).

## 2. Ergebnisdateien (`data/import/`, nicht versioniert)

| Datei                      | Inhalt                                                                                                         |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `venues.normalized.json`   | Kopf (`generatedAt`, `count`, `duplicateDistanceMeters`, `sources`, `licenses`) und sortierte Liste `venues`   |
| `report.md`                | Qualitätsbericht (Anzahl je Quelle, Sportart, Bezirk; verworfene Objekte; Dubletten; Auffälligkeiten; Größen) |
| `districts.geojson`        | 23 Bezirke, Eigenschaften `district` (1–23), `name`, `postalCode`                                              |
| `vienna-boundary.geojson`  | Landesgrenze Wien                                                                                              |
| `raw/*.json`, `raw/*.meta.json` | unveränderte Antworten und Abrufmetadaten                                                                 |

Eintrag in `venues` (Typ `NormalizedVenue`):

| Feld                         | Bedeutung                                                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `id`                         | stabile ID: `ogd:<Layer>.<OBJECTID>` oder `osm:<node\|way\|relation>/<id>`, abgeleitet vom bevorzugten Quellobjekt         |
| `source`, `sourceId`         | Quelle (`OGD_WIEN` \| `OSM`) und ID des bevorzugten Objekts                                                                |
| `sourceRefs`                 | alle zusammengeführten Quellobjekte (`source`, `sourceId`), das bevorzugte zuerst; für den periodischen Abgleich (SRS 2.3.7) |
| `name`, `lat`, `lng`         | Name, Koordinaten (6 Nachkommastellen, WGS84)                                                                              |
| `address`                    | Adresse oder `null`                                                                                                        |
| `district`                   | Bezirk 1–23 (Punkt-in-Polygon), `null` nur wenn kein Bezirkspolygon passt                                                  |
| `sportKeys`                  | Schlüssel aus `DEFAULT_SPORTS` (`basketball`, `football`, `volleyball`, `table_tennis`, `chess`)                           |
| `amenities`                  | z. B. „Belag: Asphalt“, „Beleuchtung“, „Körbe: 2“, „Ballspielkäfig“, „Fitnessgeräte“                                       |
| `accessNote`                 | optional, z. B. Öffnungszeiten, „Gebührenpflichtig“, „Zugang geduldet“                                                      |

## 3. Zuordnungsregeln

### Sportarten

- OSM: `soccer` → `football`, `beachvolleyball` → `volleyball`, `basketball`, `table_tennis`, `chess`, `volleyball` unverändert. Mehrere Werte in `sport` (durch `;`) ergeben mehrere Sportarten, nicht abgebildete Werte (z. B. `handball`, `table_soccer`, `street_soccer`) werden ignoriert. Objekte ohne abgebildete Sportart werden verworfen.
- OGD Spielplatz: Die Sportarten stehen in `SPIELPLATZ_DETAIL` (Freitext mit Tippfehlern: „Basektball“, „Vollyball“ usw.). Fußball, Basketball/Streetball, Volleyball/Beachvolleyball, Tischtennis und Schach/Bodenschach werden erkannt, Tischfußball nicht. Ein Spielplatz ohne diese Sportart wird verworfen (auch ein „Ballspielplatz“ mit nur Boccia oder Tennis).
- OGD Sportstätten: Die Sportart steht im Freitext `SPORTSTAETTEN_ART`. „Tischtennis“, „Beachvolleyball…“ usw. sind eindeutig. **Annahme:** „polysportiver Hartplatz“ (Wiener Ballspielkäfig) = Fußball + Basketball, „polysportiver Rasenplatz“ = Fußball. Solche Orte tragen die Ausstattung „Mehrzweck-Hartplatz“ bzw. „Mehrzweck-Rasenplatz“. Ob ein Käfig tatsächlich Körbe hat, gibt die Quelle nicht her.

### Öffentlichkeit

- OSM: ausgeschlossen werden `access` = `private`, `no`, `customers`, `permit`, außerdem `military`, `residents`, `members`, `delivery`. Ausgeschlossen werden auch Hallen (`indoor=yes`, `location=indoor`, `building=*`), aufgelassene Objekte (`abandoned`/`disused`) und – wenn `access` nicht ausdrücklich `yes`/`permissive`/`designated` ist – Objekte, deren Name oder Betreiber auf Schule, Hort, Verein, Club o. Ä. hinweist. Objekte ohne `access`-Tag gelten als öffentlich (OSM-Standard für Spielfelder; Risiko: eine Schulanlage ohne Tag).
- OGD Sportstätten: nur `KATEGORIE_TXT` = „Öffentlich outdoor“. „Schulsport outdoor“, „Vereinssport outdoor“ (nicht öffentlich) sowie „Turnsaal“ und „Öffentlich indoor“ (Hallen) werden verworfen.
- OGD Spielplatz: alle Spielplätze der Stadt Wien gelten als öffentlich.
- Objekte außerhalb der Landesgrenze Wien werden verworfen.

### Namen

Hat die Quelle einen Namen, wird er übernommen (OGD: „PA …“ → „Parkanlage …“, „GA …“ → „Grünanlage …“). Sonst entsteht ein beschreibender Name, nie ein erfundener Eigenname:

- mit Straße: „Basketballplatz Kuenburggasse 6“ (OSM `addr:street`, OGD: erster Teil der Adresse),
- sonst: „Ballspielplatz, 10. Bezirk“.

Das Hauptwort richtet sich nach den Sportarten (Basketballplatz, Fußballplatz, Volleyballplatz, Tischtennisplatz, Schachplatz; mehrere Ballsportarten „Ballspielplatz“; sonst „Sportplatz“). Bei zusammengeführten Orten hat ein echter Name Vorrang vor einem erzeugten.

### Bezirke

Punkt-in-Polygon gegen `BEZIRKSGRENZEOGD` (eigene Implementierung mit Multipolygon und Löchern; Punkte auf dem Rand zählen als innerhalb, bei gemeinsamen Rändern gewinnt die kleinere Bezirksnummer). Der Bezirk der Quelle (`BEZIRK`, Adresspräfix) dient nur als Plausibilitätsprüfung; Abweichungen stehen im Bericht.

### Dubletten

Objekte **verschiedener Datensätze** (Spielplatz, Sportstätten, OSM), die höchstens 30 m auseinander liegen (Haversine, mit `--max-distance` änderbar) und mindestens eine gemeinsame Sportart haben, werden zu einem Ort zusammengeführt (transitiv). Bevorzugt wird `SPIELPLATZPUNKTOGD`, dann `SPORTSTAETTENOGD`, dann OSM: Position, ID und (echter) Name kommen vom bevorzugten Objekt, Adresse vom ersten Objekt mit Adresse; Sportarten, Ausstattung und Hinweise werden vereinigt, alle Quell-IDs stehen in `sourceRefs`. Objekte desselben Datensatzes werden nie zusammengeführt (zwei Plätze nebeneinander bleiben zwei Orte). Die Reihenfolge ist deterministisch (Datensatz, dann Quell-ID; Ausgabe nach Bezirk, Name, ID), ein erneuter Lauf liefert dieselbe Datei (bis auf `generatedAt`).

## 4. Import starten

Im Projektordner (Laufwerk G: = exFAT, `npm install` vorher mit `npm run install:exfat`):

```
npm run import:venues:fetch                       # Abruf aus dem Netz + Verarbeitung
npm run import:venues:fetch -- --offline          # vorhandene Rohdaten aus data/import/raw verwenden
npm run import:venues:fetch -- --max-distance 50  # anderer Dubletten-Abstand (Meter)
```

Der Befehl baut `@gameradar/shared` und die API (`nest build`) und startet `apps/api/dist/import/cli.js`; weitere Option `--data-dir <Pfad>`. Der Import verwendet keine Datenbank und keine neuen Pakete.

## 5. Stand des ersten Laufs (2026-11-16)

Einzelheiten und Zahlen je Bezirk stehen in `data/import/report.md`.

- 1385 Orte (OGD 571, OSM 1106, davon 292 in beiden Quellen), 330 Dublettengruppen, alle 23 Bezirke belegt.
- Sportarten: Fußball 832, Basketball 546, Tischtennis 375, Volleyball 282, Schach 21, Frisbee 0.

## 6. Bekannte Lücken und Risiken

- **Frisbee** hat keine Orte (keine geeignete Quelle); der Nutzer legt sie später als Event an.
- **Schach und Tischtennis** stammen fast nur aus OSM bzw. aus den Spielplatz-Ausstattungen; die Zahl der Schachtische (21) ist klein, die Vollständigkeit hängt von den OSM-Mitwirkenden ab.
- **Basketball/Fußball aus dem Platztyp** (330 Orte, „polysportiver Hartplatz“): ob Körbe oder Tore vorhanden sind, ist nicht belegt.
- **Namen und Adressen:** Rund 70 % der Namen sind erzeugt (vor allem OSM-Plätze ohne Name), rund 73 % der Orte haben keine Adresse (OGD Spielplatz liefert keine, OSM selten). Eine Rückwärtssuche der Adresse (Geocoding) ist nicht Teil dieses Tasks.
- **Öffentlichkeit** ist bei OSM-Objekten ohne `access`-Tag eine Annahme; Schul- und Vereinsanlagen ohne Tag können enthalten sein.
- **Dubletten:** Mehrere Plätze eines Parks innerhalb von 30 m eines OGD-Punktes werden zu einem Ort. Zwei verschiedene Datensätze, die > 30 m auseinander liegen, bleiben getrennt (denkbar: ein Platz doppelt). Der Abstand ist einstellbar.
- OGD-Sportstätten „Rasenplatz“ ohne „polysportiv“ (wenige) und Sportstätten ohne klare Sportart werden verworfen; die häufigsten Gründe stehen im Bericht.
- Bezirk laut Quelle und Polygon weichen bei 7 Objekten ab (Polygon gilt).

## 7. Offene Punkte für den DB-Import

- Tabelle `venue` (SRS: name, typ = fix, lat/lng als PostGIS-Punkt, adresse, bezirk, quelle, aktiv) und `venue_sport`; `sportKeys` über `sport.key` auflösen, `sourceRefs` in eine Tabelle `venue_source` (oder JSON) für den Abgleich übernehmen.
- Abgleichsschlüssel: `sourceRefs` (nicht `id`), weil sich die bevorzugte Quelle ändern kann; Orte, die in einem späteren Lauf fehlen, nicht löschen, sondern auf `aktiv = false` prüfen (Admin-Entscheidung).
- `districts.geojson` und `vienna-boundary.geojson` als Tabellen (`district`, `city_boundary`, SRID 4326, `MultiPolygon`) laden; Bezirke 1–23, weitere Städte später (SRS 2.3.8).
- `amenities` und `accessNote` sind freie deutsche Texte; für Filter später gegebenenfalls normalisieren.
- Beim Anzeigen der Orte und Karten die Namensnennungen (siehe oben) einbauen.
