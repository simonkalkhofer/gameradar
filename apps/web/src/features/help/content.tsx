import type { ReactNode } from 'react';
import {
  DEFAULT_SPORTS,
  ELO_K_FACTOR_ESTABLISHED,
  ELO_K_FACTOR_PROVISIONAL,
  ELO_MAX,
  ELO_MIN,
  ELO_PROVISIONAL_GAMES,
  EVENT_PARTICIPANTS_MIN,
  HIGHEST_SKILL_RANK,
  LEVEL_MAX,
  LEVEL_MIN,
  LEVEL_VERDICTS,
  LEVEL_VERDICT_DELTA,
  LEVEL_VERDICT_LABELS_DE,
  LOWEST_SKILL_RANK,
  PARENTAL_CONSENT_MAX_AGE,
  PLACEMENT_REASON_MIN,
  TIERS,
  TIER_LABELS_DE,
  applyLevelVerdict,
  formatSkillRank,
  rateEloGame,
  sportSupportsResults,
} from '@gameradar/shared';
import { HELP_SOURCES_ANCHOR, PRIVACY_PATH } from '../../app/paths';
import { InlineLink } from '../../components/InlineLink';
import { formatDelta, joinList } from './format';
import { OGD_ATTRIBUTION, OGD_LICENSE, OSM_ATTRIBUTION, OSM_LICENSE } from './sources';

export type FaqItem = { id: string; question: string; answer: ReactNode };
export type FaqSection = {
  id: string;
  title: string;
  intro?: ReactNode;
  items: readonly FaqItem[];
};

// --- Values derived from the shared constants (never typed in by hand) -------------------------

const TIER_NAMES = TIERS.map((tier) => TIER_LABELS_DE[tier]);
const RANK_COUNT = TIERS.length * (LEVEL_MAX - LEVEL_MIN + 1);

/** Sports grouped by how they are rated (E1, E2, E3): derived from `DEFAULT_SPORTS`. */
export const SPORT_GROUPS = {
  team: DEFAULT_SPORTS.filter((sport) => !sportSupportsResults(sport)),
  soloLevel: DEFAULT_SPORTS.filter(
    (sport) => sportSupportsResults(sport) && sport.scaleType === 'LEVEL',
  ),
  soloElo: DEFAULT_SPORTS.filter(
    (sport) => sportSupportsResults(sport) && sport.scaleType === 'ELO',
  ),
};

const sportNames = (sports: readonly { nameDe: string }[]) =>
  joinList(sports.map((sport) => sport.nameDe));

const PROMOTION = applyLevelVerdict({ tier: 'BEGINNER', level: LEVEL_MAX }, 'TOO_LOW');
const DEMOTION = applyLevelVerdict({ tier: 'ADVANCED', level: LEVEL_MIN }, 'TOO_HIGH');
const ELO_EXAMPLE = rateEloGame({
  a: { rating: 1500, gamesPlayed: 0 },
  b: { rating: 1500, gamesPlayed: 0 },
  outcome: 'A_WINS',
});

function SportList({
  label,
  sports,
}: {
  label: string;
  sports: readonly { key: string; nameDe: string }[];
}) {
  return (
    <ul aria-label={label}>
      {sports.map((sport) => (
        <li key={sport.key}>{sport.nameDe}</li>
      ))}
    </ul>
  );
}

// --- Sections ----------------------------------------------------------------------------------

export const FAQ_SECTIONS: readonly FaqSection[] = [
  {
    id: 'erste-schritte',
    title: 'Erste Schritte',
    items: [
      {
        id: 'was-ist-gameradar',
        question: 'Was ist GameRadar?',
        answer: (
          <>
            <p>
              GameRadar zeigt dir Plätze zum Spielen in Wien und hilft dir, dich mit anderen zu
              verabreden. Du findest Orte für {sportNames(DEFAULT_SPORTS)}, kündigst an, wann du
              spielen willst, und suchst Mitspielende oder passende Gegner.
            </p>
            <p>
              Das Ranking ist ein Community-Ranking nur in GameRadar. Es hat nichts mit offiziellen
              Wertungen wie der FIDE zu tun. Plätze buchen oder bezahlen kannst du in GameRadar
              nicht, und Ligen oder Turniere gibt es nicht.
            </p>
            <p>GameRadar gilt für Wien (Bezirke 1 bis 23).</p>
          </>
        ),
      },
      {
        id: 'gast-oder-konto',
        question: 'Was ist der Unterschied zwischen Gast und Konto?',
        answer: (
          <>
            <p>
              <strong>Als Gast</strong> siehst du die Karte, die fixen Orte und Events (Titel,
              Sportart und Zeit). Du siehst keine Personen, keine Spielzeiten und keine Wartelisten
              und kannst nichts anstoßen.
            </p>
            <p>
              <strong>Mit einem Konto</strong> kannst du Spielzeiten ankündigen, dich auf
              Wartelisten eintragen, einladen und Einladungen beantworten, chatten, Events
              erstellen, Ergebnisse eintragen, dein Level aufbauen, Lieblingsplätze speichern und
              ein Profil pflegen.
            </p>
            <p>
              Ein Konto erstellst du mit E-Mail und Passwort oder mit deinem Google-Konto. Ein
              vergessenes Passwort kannst du zurücksetzen.
            </p>
          </>
        ),
      },
      {
        id: 'startbildschirm',
        question: 'Wie lege ich GameRadar auf den Startbildschirm?',
        answer: (
          <>
            <p>
              GameRadar ist eine Web-App (PWA). Du brauchst keinen App-Store. Öffne die Seite im
              Browser und lege sie wie eine App ab:
            </p>
            <ul>
              <li>
                <strong>iPhone (Safari):</strong> Tippe auf „Teilen“ und wähle „Zum
                Home-Bildschirm“.
              </li>
              <li>
                <strong>Android und Desktop:</strong> Wähle im Menü deines Browsers „Zum
                Startbildschirm hinzufügen“.
              </li>
            </ul>
            <p>
              Für Benachrichtigungen auf dem iPhone ist dieser Schritt nötig (siehe Abschnitt
              „Benachrichtigungen“).
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: 'karte-und-orte',
    title: 'Karte und Orte',
    items: [
      {
        id: 'filter-suche-liste',
        question: 'Wie finde ich einen passenden Ort?',
        answer: (
          <>
            <p>
              Die Karte zeigt alle Orte mit einem Symbol je Sportart. Mit der Filterleiste grenzt du
              ein:
            </p>
            <ul>
              <li>nach Sportart,</li>
              <li>nach Bezirk,</li>
              <li>nach Entfernung zu deinem Standort,</li>
              <li>nach Zeitraum.</li>
            </ul>
            <p>
              Mit der Suche findest du einen Ort über seinen Namen. Die Listenansicht zeigt
              dieselben Treffer als Liste. Tippe auf einen Ort für Name, Adresse, Sportarten und
              Ausstattung.
            </p>
          </>
        ),
      },
      {
        id: 'entfernung-standort',
        question: 'Warum braucht die Entfernung meinen Standort? Wird er gespeichert?',
        answer: (
          <>
            <p>
              Um dir die Entfernung zu einem Ort zu zeigen, muss dein Browser deinen Standort
              kennen. GameRadar fragt erst danach, wenn du es brauchst, und erklärt vorher, wofür.
            </p>
            <p>
              Dein genauer Standort wird <strong>nicht gespeichert</strong>. Er liegt nur im
              Speicher des Browsers, solange du die App nutzt. Für die Entfernung schickt die App
              ihn gerundet mit der Suchanfrage an den Server. Dort wird er nur dafür berechnet und
              nicht abgelegt. Ohne Standort funktionieren Karte, Suche und alle anderen Filter
              weiter. Entfernungen werden auf 100 Meter genau angezeigt.
            </p>
            <p>
              Mehr dazu in der <InlineLink to={PRIVACY_PATH}>Datenschutzerklärung</InlineLink>.
            </p>
          </>
        ),
      },
      {
        id: 'woher-orte',
        question: 'Woher stammen die Orte?',
        answer: (
          <>
            <p>
              Die fixen Orte kommen aus offenen Daten der Stadt Wien und aus OpenStreetMap. Mehr
              dazu steht im Abschnitt{' '}
              <InlineLink to={{ hash: `#${HELP_SOURCES_ANCHOR}` }}>
                „Datenquellen und Lizenzen“
              </InlineLink>
              .
            </p>
            <p>
              Fixe Orte können normale Nutzende nicht löschen. Für Sportarten ohne fixe Orte in
              diesen Quellen, zum Beispiel Frisbee, erstellst du ein Event an einem Ort deiner Wahl
              in Wien.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: 'spielen-und-verabreden',
    title: 'Spielen und Verabreden',
    items: [
      {
        id: 'spielzeit',
        question: 'Wie kündige ich eine Spielzeit an? Was heißt „Ich bin auch dabei“?',
        answer: (
          <>
            <p>
              Öffne einen Ort und gib an, wann du dort spielen willst: Datum, Startzeit,
              voraussichtliche Dauer und Sportart. Die Zeit muss in der Zukunft liegen, alle Zeiten
              gelten in Wiener Zeit. Du kannst die Ankündigung später bearbeiten oder zurückziehen.
              Vergangene Ankündigungen verfallen automatisch.
            </p>
            <p>
              Andere sehen deine Ankündigung am Ort (mit Nickname, Sportart, Uhrzeit und Level) und
              können sich mit „Ich bin auch dabei“ anschließen. Das sehen nur Personen mit Konto.
            </p>
          </>
        ),
      },
      {
        id: 'warteliste',
        question: 'Was ist die Warteliste und wer sieht mich dort?',
        answer: (
          <>
            <p>
              Auf der Warteliste trägst du dich für einen Ort und eine Sportart ein, wenn du
              Mitspielende suchst. Optional gibst du einen bevorzugten Zeitraum an.
            </p>
            <p>
              <strong>Namen und Level</strong> der Wartenden sehen nur Personen, die selbst auf
              dieser Warteliste stehen. Alle anderen Angemeldeten sehen nur die Anzahl. Gäste sehen
              Wartelisten gar nicht.
            </p>
          </>
        ),
      },
      {
        id: 'einladungen',
        question: 'Wie lade ich jemanden ein?',
        answer: (
          <p>
            Wenn du auf der Warteliste stehst, kannst du andere Wartende zu einem gemeinsamen Spiel
            einladen, mit einem Vorschlag für Zeit und Ort. Die eingeladene Person nimmt an oder
            lehnt ab. Bei Annahme entsteht ein vereinbartes Spiel, das am Ort erscheint, und ein
            gemeinsamer Chat öffnet sich.
          </p>
        ),
      },
      {
        id: 'chat',
        question: 'Wie funktioniert der Chat? Wie blockiere oder melde ich jemanden?',
        answer: (
          <>
            <p>
              Im Chat stimmen sich die Beteiligten eines vereinbarten Spiels oder eines Events über
              Zeit und Ort ab. Nachrichten kommen in Echtzeit an.
            </p>
            <ul>
              <li>
                <strong>Blockieren:</strong> Du kannst andere Personen im Chat blockieren.
              </li>
              <li>
                <strong>Melden:</strong> Du kannst Personen, Chatnachrichten, Events und strittige
                Ergebnisse melden. Die Administration prüft gemeldete Inhalte.
              </li>
            </ul>
            <p>
              Chatnachrichten werden 90 Tage nach dem Spiel gelöscht (siehe{' '}
              <InlineLink to={PRIVACY_PATH}>Datenschutzerklärung</InlineLink>).
            </p>
          </>
        ),
      },
      {
        id: 'events',
        question: 'Wie erstelle ich ein Event?',
        answer: (
          <>
            <p>
              Ein Event ist ein Spieltreffen an einem frei gewählten Ort, zum Beispiel Frisbee im
              Park. Du wählst Sportart, Ort auf der Karte, Datum, Uhrzeit und die maximale
              Teilnehmerzahl und schreibst Titel und Beschreibung.
            </p>
            <ul>
              <li>Der Ort muss in Wien liegen.</li>
              <li>Die maximale Teilnehmerzahl muss mindestens {EVENT_PARTICIPANTS_MIN} sein.</li>
              <li>
                Du kannst dein Event bearbeiten oder absagen. Teilnehmende werden darüber
                informiert.
              </li>
              <li>Andere treten bei oder aus, solange Plätze frei sind.</li>
            </ul>
            <p>Abgelaufene Events werden nach 30 Tagen gelöscht.</p>
          </>
        ),
      },
      {
        id: 'lieblingsplaetze',
        question: 'Was sind Lieblingsplätze?',
        answer: (
          <p>
            Du kannst einen Ort als Lieblingsplatz markieren und die Markierung wieder entfernen.
            Deine Lieblingsplätze erscheinen in einer eigenen Liste. Für sie kannst du
            Benachrichtigungen über neue Spielzeiten bekommen.
          </p>
        ),
      },
    ],
  },
  {
    id: 'ergebnis-und-ranking',
    title: 'Ergebnis und Ranking',
    intro: (
      <p>
        Das Ranking zeigt, wie gut du in einer Sportart spielst. Es gilt je Sportart und ist ein
        app-internes Community-Ranking.
      </p>
    ),
    items: [
      {
        id: 'ranking-ueberblick',
        question: 'Wie ist das Ranking aufgebaut?',
        answer: (
          <>
            <p>
              Es gibt {TIERS.length} Stufen: {joinList(TIER_NAMES)}. Jede Stufe hat {LEVEL_MAX}{' '}
              Level (Level {LEVEL_MIN} bis {LEVEL_MAX}). Das ergibt {RANK_COUNT} Ränge.
              „Fortgeschritten 5“ heißt zum Beispiel: Stufe Fortgeschritten, Level 5.
            </p>
            <p>Schach hat statt Stufen und Leveln eine ELO-Zahl (siehe unten).</p>
          </>
        ),
      },
      {
        id: 'ranking-einstufung',
        question: 'Wie komme ich zu meinem ersten Level?',
        answer: (
          <>
            <p>
              Beim ersten Spielen einer Sportart stellst du eine <strong>Einstufungsanfrage</strong>
              : Du wählst eine Stufe und begründest sie, zum Beispiel „spiele seit 5 Jahren im
              Verein“. Die Begründung braucht mindestens {PLACEMENT_REASON_MIN} Zeichen.
            </p>
            <p>
              Die Administration prüft die Anfrage und nimmt sie an, passt sie an (eine andere
              Stufe) oder lehnt sie ab. Nach einer Ablehnung kannst du eine neue Anfrage stellen.
              Wird die Anfrage angenommen, startest du in <strong>Level {LEVEL_MIN}</strong> der
              genehmigten Stufe.
            </p>
            <p>
              Bis zur Prüfung kannst du schon spielen. Du wirst dann als „nicht eingestuft“
              angezeigt. Bei Schach gibst du statt einer Stufe eine Start-ELO an.
            </p>
          </>
        ),
      },
      {
        id: 'ranking-sportarten',
        question: 'Welche Sportarten sind Team-, welche Einzelsportarten?',
        answer: (
          <>
            <p>Ob Ergebnisse gewertet werden, hängt von der Sportart ab.</p>
            <p>
              <strong>Teamsportarten</strong> (nur Level, keine Ergebnisse):
            </p>
            <SportList label="Teamsportarten" sports={SPORT_GROUPS.team} />
            <p>
              <strong>Einzelsportarten mit Level</strong> (Ergebnis und gegenseitige Bewertung):
            </p>
            <SportList label="Einzelsportarten mit Level" sports={SPORT_GROUPS.soloLevel} />
            <p>
              <strong>Einzelsportart mit ELO</strong> (Ergebnis und automatische Berechnung):
            </p>
            <SportList label="Einzelsportarten mit ELO" sports={SPORT_GROUPS.soloElo} />
            <p>Die Liste der Sportarten pflegt die Administration, sie kann sich ändern.</p>
          </>
        ),
      },
      {
        id: 'ranking-einzel',
        question: 'Wie läuft ein Spiel in einer Einzelsportart ab?',
        answer: (
          <>
            <ol>
              <li>
                Ihr spielt 1 gegen 1, nachdem eine Einladung angenommen wurde. Nach Spielbeginn
                trägt eine beteiligte Person das Ergebnis ein (wer gewonnen hat oder Unentschieden).
              </li>
              <li>
                Die Gegenseite <strong>bestätigt</strong> das Ergebnis oder gibt ein{' '}
                <strong>anderes Ergebnis</strong> an. Dann ist das Spiel „strittig“. Strittige
                Spiele zählen nicht und können gemeldet werden. Die Administration bearbeitet sie.
              </li>
              <li>
                Ist das Ergebnis von beiden bestätigt, bewertet ihr euch gegenseitig (nur bei
                Sportarten mit Level, nicht bei Schach):
                <ul aria-label="Bewertungen">
                  {LEVEL_VERDICTS.map((verdict) => (
                    <li key={verdict}>
                      „{LEVEL_VERDICT_LABELS_DE[verdict]}“:{' '}
                      {formatDelta(LEVEL_VERDICT_DELTA[verdict])} Level
                    </li>
                  ))}
                </ul>
              </li>
            </ol>
            <p>Pro Spiel gibt es nur eine Bewertung der Gegenseite.</p>
          </>
        ),
      },
      {
        id: 'ranking-stufenwechsel',
        question: 'Was passiert bei Level 10 und Level 1? Gibt es Grenzen?',
        answer: (
          <>
            <ul>
              <li>
                <strong>Aufstieg:</strong> Wer in Level {LEVEL_MAX} einer Stufe „+1“ bekommt, steigt
                in Level {LEVEL_MIN} der nächsten Stufe auf, zum Beispiel{' '}
                {formatSkillRank(PROMOTION.previousRank)} → {formatSkillRank(PROMOTION.newRank)}.
              </li>
              <li>
                <strong>Abstieg:</strong> Wer in Level {LEVEL_MIN} einer Stufe „−1“ bekommt, steigt
                in Level {LEVEL_MAX} der darunterliegenden Stufe ab, zum Beispiel{' '}
                {formatSkillRank(DEMOTION.previousRank)} → {formatSkillRank(DEMOTION.newRank)}.
              </li>
              <li>
                <strong>Grenzen:</strong> Der unterste Rang ist {formatSkillRank(LOWEST_SKILL_RANK)}
                , der höchste {formatSkillRank(HIGHEST_SKILL_RANK)}. Dort ändert sich nichts mehr: „
                {LEVEL_VERDICT_LABELS_DE.TOO_HIGH}“ bei {formatSkillRank(LOWEST_SKILL_RANK)} und „
                {LEVEL_VERDICT_LABELS_DE.TOO_LOW}“ bei {formatSkillRank(HIGHEST_SKILL_RANK)} bleiben
                ohne Wirkung.
              </li>
            </ul>
            <p>Jede Änderung wird mit Spiel und Bewertung protokolliert.</p>
          </>
        ),
      },
      {
        id: 'ranking-team',
        question: 'Wie funktioniert das Level bei Teamsportarten?',
        answer: (
          <p>
            Bei {sportNames(SPORT_GROUPS.team)} zeigt dein Level das, was in der geprüften
            Einstufungsanfrage genehmigt wurde. Es gibt keine Ergebnisse und keine Bewertung nach
            Spielen. Das Level ändert nur die Administration.
          </p>
        ),
      },
      {
        id: 'ranking-schach',
        question: 'Wie funktioniert die ELO bei Schach?',
        answer: (
          <>
            <p>
              Bei {sportNames(SPORT_GROUPS.soloElo)} hast du statt eines Levels eine ELO-Zahl
              zwischen {ELO_MIN} und {ELO_MAX}. Der Startwert kommt aus der geprüften
              Einstufungsanfrage. Nach jedem bestätigten Spiel (Sieg, Unentschieden oder Niederlage)
              rechnet GameRadar die ELO automatisch neu. Eine Bewertung durch die Gegenseite gibt es
              nicht.
            </p>
            <p>
              Wie stark sich die ELO ändert, bestimmt der K-Faktor. Er ist{' '}
              <strong>{ELO_K_FACTOR_PROVISIONAL}</strong> für deine ersten {ELO_PROVISIONAL_GAMES}{' '}
              gewerteten Spiele und danach <strong>{ELO_K_FACTOR_ESTABLISHED}</strong>. Jede Person
              rechnet mit ihrem eigenen K-Faktor. Die Änderung wird auf eine ganze Zahl gerundet.
            </p>
            <p>
              Beispiel: ELO {ELO_EXAMPLE.a.previousRating} gewinnt gegen ELO{' '}
              {ELO_EXAMPLE.b.previousRating} (beide mit K-Faktor {ELO_EXAMPLE.a.kFactor}). Danach
              hat die Gewinnerin oder der Gewinner {ELO_EXAMPLE.a.newRating}, die Gegenseite{' '}
              {ELO_EXAMPLE.b.newRating}.
            </p>
          </>
        ),
      },
      {
        id: 'ranking-nicht-eingestuft',
        question: 'Zählen Spiele mit Personen, die nicht eingestuft sind?',
        answer: (
          <p>
            Bestätigte Spiele zählen immer für deine Spielhistorie und Statistik. Eine
            Level-Bewertung oder eine ELO-Änderung gibt es aber nur, wenn <strong>beide</strong>{' '}
            Personen in dieser Sportart eingestuft sind.
          </p>
        ),
      },
      {
        id: 'ranking-fairness',
        question: 'Wie schützt GameRadar das Ranking vor Missbrauch?',
        answer: (
          <ul>
            <li>Ein Ergebnis zählt erst, wenn beide Seiten es bestätigt haben.</li>
            <li>Pro Spiel und Gegenseite gibt es nur eine Bewertung.</li>
            <li>
              Auffällige Muster, zum Beispiel viele bestätigte Spiele derselben zwei Konten in
              kurzer Zeit, werden für die Administration markiert und geprüft. Konten werden dadurch
              nicht automatisch gesperrt.
            </li>
            <li>Falsche Ergebnisse kannst du melden.</li>
          </ul>
        ),
      },
    ],
  },
  {
    id: 'konto-und-datenschutz',
    title: 'Konto und Datenschutz',
    items: [
      {
        id: 'konto-loeschen',
        question: 'Wie lösche ich mein Konto? Was passiert mit meinen Daten?',
        answer: (
          <>
            <p>
              Du kannst dein Konto in den Einstellungen löschen. Dabei werden dein Konto und deine
              personenbezogenen Daten entfernt. Gespielte Ergebnisse bleiben für das Ranking
              erhalten, aber <strong>anonymisiert</strong>: Sie sind dann keiner Person mehr
              zuordenbar.
            </p>
            <p>
              Details zu Fristen und Rechten stehen in der{' '}
              <InlineLink to={PRIVACY_PATH}>Datenschutzerklärung</InlineLink>.
            </p>
          </>
        ),
      },
      {
        id: 'unter-14',
        question: 'Ich bin unter 14. Darf ich GameRadar nutzen?',
        answer: (
          <>
            <p>
              Es gibt kein Mindestalter. Für Personen unter 14 Jahren ist aber nach § 4 Abs. 4 DSG
              die Zustimmung der Eltern nötig. Bei der Registrierung gibst du dein Geburtsjahr an.
              Ist der Unterschied zum aktuellen Jahr höchstens {PARENTAL_CONSENT_MAX_AGE} Jahre,
              bestätigst du mit einem Häkchen, dass deine Eltern zugestimmt haben.
            </p>
            <p>
              Im Chat kannst du andere blockieren und Nachrichten melden. Gemeldete Inhalte werden
              moderiert.
            </p>
          </>
        ),
      },
      {
        id: 'sichtbarkeit',
        question: 'Was sehen andere über mich?',
        answer: (
          <>
            <p>
              Öffentlich sichtbar ist nur dein <strong>Nickname</strong>, nicht dein Klarname und
              nicht deine E-Mail-Adresse. Gäste sehen gar keine Personen. Namen und Level auf einer
              Warteliste sehen nur Personen, die selbst auf dieser Warteliste stehen.
            </p>
            <p>Deinen genauen Standort speichert GameRadar nicht.</p>
          </>
        ),
      },
      {
        id: 'datenschutzerklaerung',
        question: 'Wo steht, welche Daten ihr verarbeitet?',
        answer: (
          <p>
            In der <InlineLink to={PRIVACY_PATH}>Datenschutzerklärung</InlineLink>.
          </p>
        ),
      },
    ],
  },
  {
    id: 'benachrichtigungen',
    title: 'Benachrichtigungen',
    items: [
      {
        id: 'push',
        question: 'Wie bekomme ich Benachrichtigungen? Kann ich sie abschalten?',
        answer: (
          <>
            <p>
              GameRadar benachrichtigt dich bei neuen Einladungen, Chatnachrichten, Änderungen an
              Events, ausstehenden Ergebnisbestätigungen und neuen Spielzeiten an deinen
              Lieblingsplätzen.
            </p>
            <p>
              <strong>Web-Push</strong> gibt es nur nach deiner Zustimmung im Browser. GameRadar
              fragt erst, wenn es nötig ist, und erklärt vorher, wofür. Du kannst Benachrichtigungen
              einzeln ein- und ausschalten.
            </p>
            <p>Ohne Web-Push benachrichtigt dich GameRadar per E-Mail.</p>
          </>
        ),
      },
      {
        id: 'push-iphone',
        question: 'Warum bekomme ich auf dem iPhone keine Push-Nachrichten?',
        answer: (
          <p>
            Auf dem iPhone funktioniert Web-Push erst ab iOS 16.4 und nur, nachdem du GameRadar mit
            „Zum Home-Bildschirm“ abgelegt hast. Öffne GameRadar danach über das Symbol auf dem
            Home-Bildschirm und erlaube Benachrichtigungen dort.
          </p>
        ),
      },
    ],
  },
  {
    id: HELP_SOURCES_ANCHOR,
    title: 'Datenquellen und Lizenzen',
    items: [
      {
        id: 'datenquellen-orte',
        question: 'Woher kommen die Daten zu den Orten?',
        answer: (
          <>
            <ul>
              <li>
                <strong>{OGD_ATTRIBUTION}</strong>. Open Government Data der Stadt Wien, Lizenz{' '}
                {OGD_LICENSE}.
              </li>
              <li>
                <strong>{OSM_ATTRIBUTION}</strong>. Daten von OpenStreetMap, Lizenz {OSM_LICENSE}.
              </li>
            </ul>
            <p>
              GameRadar führt beide Quellen zusammen: Orte, die in beiden vorkommen, erscheinen nur
              einmal. Wo eine Quelle keinen Namen nennt, erzeugt GameRadar einen beschreibenden
              Namen (zum Beispiel Sportart und Straße).
            </p>
          </>
        ),
      },
      {
        id: 'datenquellen-karte',
        question: 'Woher kommt die Karte?',
        answer: (
          <p>
            Die Kartendarstellung basiert auf OpenStreetMap-Daten ({OSM_ATTRIBUTION}, Lizenz{' '}
            {OSM_LICENSE}). Die Kartenkacheln liefert GameRadar von einem eigenen Server aus, weil
            die öffentlichen OpenStreetMap-Server nicht für Anwendungen mit hoher Last gedacht sind.
            Die Quellenangabe findest du in der Karte.
          </p>
        ),
      },
      {
        id: 'datenquellen-haftung',
        question: 'Sind die Angaben zu den Orten vollständig und verlässlich?',
        answer: (
          <>
            <p>
              Nicht unbedingt. Die Daten stammen aus offenen Quellen und können unvollständig,
              veraltet oder ungenau sein. Zum Beispiel fehlen bei vielen Orten Adressen, und ob ein
              Platz tatsächlich öffentlich zugänglich ist, kann die Quelle nicht immer sagen.
            </p>
            <p>
              GameRadar übernimmt <strong>keine Haftung</strong> für die Verfügbarkeit oder den
              Zustand der Spielorte. Sieh am besten vor Ort nach, ob ein Platz nutzbar ist.
            </p>
          </>
        ),
      },
    ],
  },
];
