# Test-Fixtures für den Import der Spielorte

Kleine, echte Ausschnitte der Antworten der Datenquellen (Stand der Abrufe: 2026-11-16). Sie dienen nur den Tests der Parser; die vollständigen Rohdaten liegen unversioniert unter `data/import/raw/`.

| Datei                           | Quelle                                                           | Lizenz / Namensnennung                                  |
| ------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- |
| `ogd-spielplatz.sample.json`    | OGD Wien, WFS-Layer `ogdwien:SPIELPLATZPUNKTOGD` (8 Objekte)     | CC BY 4.0 – „Datenquelle: Stadt Wien – data.wien.gv.at“ |
| `ogd-sportstaetten.sample.json` | OGD Wien, WFS-Layer `ogdwien:SPORTSTAETTENOGD` (8 Objekte)       | CC BY 4.0 – „Datenquelle: Stadt Wien – data.wien.gv.at“ |
| `ogd-bezirke.sample.json`       | OGD Wien, WFS-Layer `ogdwien:BEZIRKSGRENZEOGD` (Bezirke 1 und 2) | CC BY 4.0 – „Datenquelle: Stadt Wien – data.wien.gv.at“ |
| `ogd-landesgrenze.sample.json`  | OGD Wien, WFS-Layer `ogdwien:LANDESGRENZEOGD`                    | CC BY 4.0 – „Datenquelle: Stadt Wien – data.wien.gv.at“ |
| `overpass.sample.json`          | OpenStreetMap über die Overpass API (16 Objekte)                 | ODbL 1.0 – „© OpenStreetMap-Mitwirkende“                |

Hinweise:

- Eigenschaften und Koordinaten der Punkte sind unverändert übernommen (Auswahl der Objekte nach Testfall, z. B. nicht öffentlich, Hallen, Tippfehler in der Ausstattung, Mehrfachsportarten).
- Die Polygone in `ogd-bezirke.sample.json` und `ogd-landesgrenze.sample.json` sind **vereinfacht** (nur jeder n-te Stützpunkt, damit die Dateien klein bleiben); Eigenschaften sind unverändert. Sie genügen für Tests mit Punkten deutlich innerhalb bzw. außerhalb, nicht für Grenzfälle am Rand.
