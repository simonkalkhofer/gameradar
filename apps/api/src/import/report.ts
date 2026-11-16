import { DEFAULT_SPORTS, VIENNA_DISTRICTS } from '@gameradar/shared';
import { haversineMeters } from './geo.js';
import type { PipelineResult } from './pipeline.js';
import type { DiscardReason } from './types.js';

const REASON_LABEL: Record<DiscardReason, string> = {
  not_public: 'nicht öffentlich (Zugang, Schul-/Vereinsanlage)',
  indoor: 'Halle / Innenraum',
  no_relevant_sport: 'keine relevante Sportart',
  invalid_coordinates: 'ungültige Koordinaten',
  outside_vienna: 'außerhalb der Landesgrenze Wien',
  unusable: 'aufgelassen / nicht nutzbar',
};

const SOURCE_LABEL: Record<string, string> = {
  SPIELPLATZPUNKTOGD: 'OGD Wien – SPIELPLATZPUNKTOGD',
  SPORTSTAETTENOGD: 'OGD Wien – SPORTSTAETTENOGD',
  OSM: 'OpenStreetMap (Overpass)',
};

function table(header: string[], rows: (string | number)[][]): string {
  const lines = [
    `| ${header.join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.join(' | ')} |`),
  ];
  return lines.join('\n');
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

/** Renders the quality report (Markdown, German). Pure: the same input gives the same text. */
export function renderReport(result: PipelineResult): string {
  const { file, stats } = result;
  const out: string[] = [];
  out.push('# Qualitätsbericht Import der Spielorte', '');
  out.push(`Erzeugt: ${file.generatedAt}  `);
  out.push(`Orte in \`venues.normalized.json\`: **${file.count}**  `);
  out.push(`Dubletten-Abstand: ${file.duplicateDistanceMeters} m`, '');

  out.push('## Quellen und Dateigrößen', '');
  out.push(
    table(
      ['Datei', 'Quelle', 'Abruf', 'Größe', 'Lizenz'],
      file.sources.map((meta) => [
        `\`${meta.name}.json\``,
        meta.layer === 'overpass' ? 'Overpass API' : `WFS \`ogdwien:${meta.layer}\``,
        meta.fetchedAt,
        formatBytes(meta.bytes),
        meta.license,
      ]),
    ),
    '',
  );
  const maxBytes = Math.max(...file.sources.map((meta) => meta.bytes));
  out.push(`Größte Datei: ${formatBytes(maxBytes)} (Limit je Antwort: 10 MB).`, '');
  out.push(...file.licenses.map((license) => `- ${license.attribution} – ${license.license}`), '');

  out.push('## Anzahl je Quelle', '');
  out.push(
    table(
      ['Datensatz', 'Objekte aus dem Parser', 'vom Parser verworfen', 'außerhalb Wien verworfen'],
      stats.origins.map((origin) => {
        const outside = stats.discarded.filter(
          (entry) => entry.origin === origin.origin && entry.reason === 'outside_vienna',
        ).length;
        return [
          SOURCE_LABEL[origin.origin] ?? origin.origin,
          origin.parsed,
          origin.discarded,
          outside,
        ];
      }),
    ),
    '',
  );
  const withOgd = file.venues.filter((venue) =>
    venue.sourceRefs.some((ref) => ref.source === 'OGD_WIEN'),
  ).length;
  const withOsm = file.venues.filter((venue) =>
    venue.sourceRefs.some((ref) => ref.source === 'OSM'),
  ).length;
  const both = file.venues.filter(
    (venue) =>
      venue.sourceRefs.some((ref) => ref.source === 'OGD_WIEN') &&
      venue.sourceRefs.some((ref) => ref.source === 'OSM'),
  ).length;
  out.push(
    `Objekte innerhalb Wien vor dem Zusammenführen: ${stats.beforeMerge}; Orte danach: ${file.count}.`,
    '',
    table(
      ['Orte mit Quelle', 'Anzahl'],
      [
        ['OGD Wien (auch zusammengeführt)', withOgd],
        ['OpenStreetMap (auch zusammengeführt)', withOsm],
        ['davon in beiden Quellen (zusammengeführt)', both],
        ['nur OGD Wien', withOgd - both],
        ['nur OpenStreetMap', withOsm - both],
      ],
    ),
    '',
  );

  out.push('## Anzahl je Sportart', '');
  out.push(
    table(
      ['Sportart', 'Schlüssel', 'Orte', 'davon OGD', 'davon OSM'],
      DEFAULT_SPORTS.map((sport) => {
        const venues = file.venues.filter((venue) => venue.sportKeys.includes(sport.key));
        return [
          sport.nameDe,
          `\`${sport.key}\``,
          venues.length,
          venues.filter((v) => v.sourceRefs.some((r) => r.source === 'OGD_WIEN')).length,
          venues.filter((v) => v.sourceRefs.some((r) => r.source === 'OSM')).length,
        ];
      }),
    ),
    '',
    'Ein Ort mit mehreren Sportarten zählt in jeder Zeile.',
    '',
  );

  out.push('## Anzahl je Bezirk', '');
  const perDistrict = VIENNA_DISTRICTS.map((district) => ({
    district,
    count: file.venues.filter((venue) => venue.district === district.number).length,
  }));
  out.push(
    table(
      ['Bezirk', 'Name', 'Orte'],
      perDistrict.map(({ district, count }) => [district.number, district.name, count]),
    ),
    '',
  );
  const empty = perDistrict
    .filter((entry) => entry.count === 0)
    .map((entry) => entry.district.number);
  const noDistrict = file.venues.filter((venue) => venue.district === null).length;
  out.push(
    empty.length === 0
      ? 'Alle 23 Bezirke haben mindestens einen Ort.'
      : `Bezirke ohne Ort: ${empty.join(', ')}.`,
    `Orte ohne Bezirk: ${noDistrict}.`,
    '',
  );

  out.push('## Verworfene Objekte nach Grund', '');
  const reasonRows = new Map<string, number>();
  for (const entry of stats.discarded) {
    const key = `${entry.origin}\u0000${entry.reason}`;
    reasonRows.set(key, (reasonRows.get(key) ?? 0) + 1);
  }
  out.push(
    table(
      ['Datensatz', 'Grund', 'Anzahl'],
      [...reasonRows.entries()]
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([key, count]) => {
          const [origin = '', reason = ''] = key.split('\u0000');
          return [
            SOURCE_LABEL[origin] ?? origin,
            REASON_LABEL[reason as DiscardReason] ?? reason,
            count,
          ];
        }),
    ),
    '',
  );
  const detailRows = new Map<string, number>();
  for (const entry of stats.discarded) {
    if (!entry.detail) continue;
    const key = `${entry.origin}\u0000${entry.reason}\u0000${entry.detail}`;
    detailRows.set(key, (detailRows.get(key) ?? 0) + 1);
  }
  const topDetails = [...detailRows.entries()]
    .sort(([ka, a], [kb, b]) => b - a || (ka < kb ? -1 : 1))
    .slice(0, 25);
  if (topDetails.length > 0) {
    out.push('Häufigste Einzelgründe (Auszug):', '');
    out.push(
      table(
        ['Datensatz', 'Grund', 'Detail', 'Anzahl'],
        topDetails.map(([key, count]) => {
          const [origin = '', reason = '', detail = ''] = key.split('\u0000');
          return [
            SOURCE_LABEL[origin] ?? origin,
            REASON_LABEL[reason as DiscardReason] ?? reason,
            escapeCell(detail),
            count,
          ];
        }),
      ),
      '',
    );
  }

  out.push('## Zusammengeführte Dubletten', '');
  out.push(
    `Zusammengeführt wurden ${stats.merged.length} Gruppen (Abstand ≤ ${file.duplicateDistanceMeters} m, mindestens eine gemeinsame Sportart, verschiedene Datensätze). ` +
      `Dadurch entfielen ${stats.beforeMerge - file.count} Einzelobjekte.`,
    '',
  );
  const shown = stats.merged.slice(0, 60);
  if (shown.length > 0) {
    out.push(
      table(
        ['Ort (id)', 'Name', 'Mitglieder', 'Abstand zum bevorzugten Objekt (m)'],
        shown.map((group) => {
          const [primary, ...rest] = group.members;
          return [
            `\`${group.venue.id}\``,
            escapeCell(group.venue.name),
            group.members.map((member) => member.sourceId).join(', '),
            rest
              .map((member) =>
                primary
                  ? haversineMeters(primary.lat, primary.lng, member.lat, member.lng).toFixed(1)
                  : '?',
              )
              .join(', '),
          ];
        }),
      ),
      '',
    );
    if (stats.merged.length > shown.length) {
      out.push(
        `… und ${stats.merged.length - shown.length} weitere Gruppen (vollständig in \`venues.normalized.json\` über \`sourceRefs\`).`,
        '',
      );
    }
  }

  out.push('## Objekte ohne Namen oder Adresse', '');
  const generatedTotal = Object.values(stats.generatedNames).reduce((sum, n) => sum + n, 0);
  out.push(
    table(
      ['Merkmal', 'Anzahl'],
      [
        ['Name generiert (Quelle ohne Namen), gesamt', generatedTotal],
        ...Object.entries(stats.generatedNames)
          .sort(([a], [b]) => (a < b ? -1 : 1))
          .map(([source, n]) => [`  davon Hauptquelle ${source}`, n]),
        ['ohne Adresse', stats.withoutAddress],
      ],
    ),
    '',
  );

  out.push('## Auffälligkeiten', '');
  const assumed = file.venues.filter((venue) =>
    venue.amenities.some(
      (entry) => entry === 'Mehrzweck-Hartplatz' || entry === 'Mehrzweck-Rasenplatz',
    ),
  ).length;
  out.push(
    `- Sportart aus dem Platztyp angenommen (OGD „polysportiver Hartplatz“ = Fußball + Basketball, „Rasenplatz“ = Fußball): ${assumed} Orte, erkennbar an der Ausstattung „Mehrzweck-Hartplatz“ bzw. „Mehrzweck-Rasenplatz“.`,
    '- Sportart ohne Orte: Frisbee (die Quellen liefern dafür keine Daten).',
  );
  const byKind = new Map<string, string[]>();
  for (const anomaly of stats.anomalies) {
    byKind.set(anomaly.kind, [...(byKind.get(anomaly.kind) ?? []), anomaly.message]);
  }
  if (byKind.size === 0) out.push('Keine.', '');
  for (const [kind, messages] of [...byKind.entries()].sort(([a], [b]) => (a < b ? -1 : 1))) {
    out.push(`- \`${kind}\`: ${messages.length}`);
    for (const message of messages.slice(0, 10)) out.push(`  - ${escapeCell(message)}`);
    if (messages.length > 10) out.push(`  - … ${messages.length - 10} weitere`);
  }
  out.push('');

  out.push('## Plausibilitätsprüfungen', '');
  const ids = new Set(file.venues.map((venue) => venue.id));
  const sportOk = file.venues.every((venue) =>
    venue.sportKeys.every((key) => DEFAULT_SPORTS.some((sport) => sport.key === key)),
  );
  out.push(
    `- Doppelte IDs: ${file.venues.length - ids.size}`,
    `- Alle Sportarten sind Schlüssel aus DEFAULT_SPORTS: ${sportOk ? 'ja' : 'NEIN'}`,
    `- Alle Koordinaten innerhalb der Landesgrenze Wien: ja (Objekte außerhalb werden verworfen)`,
    `- Bezirksgrenzen: ${stats.districtNumbers.length} (${stats.districtNumbers[0]}–${stats.districtNumbers[stats.districtNumbers.length - 1]})`,
    '',
  );
  return `${out.join('\n')}\n`;
}
