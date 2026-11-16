import type { ReactNode } from 'react';
import { PARENTAL_CONSENT_MAX_AGE } from '@gameradar/shared';
import { HELP_PATH } from '../../app/paths';
import { THEME_STORAGE_KEY } from '../../app/theme';
import { InlineLink } from '../../components/InlineLink';
import { ONBOARDING_STORAGE_KEY } from '../onboarding/storage';
import { Placeholder } from './placeholders';
import {
  BACKUP_RETENTION_DAYS,
  CHAT_RETENTION_DAYS,
  EXPIRED_ENTRIES_RETENTION_DAYS,
} from './retention';

export type LegalSection = { id: string; title: string; body: ReactNode };

/** Authority named in the right to lodge a complaint. */
export const DATA_PROTECTION_AUTHORITY = 'Österreichische Datenschutzbehörde';

const GDPR = 'DSGVO';

export const LEGAL_SECTIONS: readonly LegalSection[] = [
  {
    id: 'verantwortliche',
    title: '1. Verantwortliche Stelle',
    body: (
      <>
        <p>Verantwortlich für die Verarbeitung deiner Daten in GameRadar ist:</p>
        <ul>
          <li>
            Name: <Placeholder>Name der verantwortlichen Person oder Organisation</Placeholder>
          </li>
          <li>
            Anschrift: <Placeholder>Straße, Hausnummer, Postleitzahl, Ort, Österreich</Placeholder>
          </li>
          <li>
            Kontakt für Datenschutzanfragen:{' '}
            <Placeholder>E-Mail-Adresse für Datenschutzanfragen</Placeholder>
          </li>
        </ul>
        <p>
          <Placeholder>
            Falls eine Datenschutzbeauftragte oder ein Datenschutzbeauftragter benannt ist: Kontakt
            eintragen
          </Placeholder>
        </p>
      </>
    ),
  },
  {
    id: 'grundsatz',
    title: '2. Grundsatz',
    body: (
      <p>
        GameRadar verarbeitet nur die Daten, die für die Funktionen der App nötig sind
        (Datensparsamkeit). Diese Erklärung folgt der Datenschutz-Grundverordnung ({GDPR}) und dem
        österreichischen Datenschutzgesetz (DSG). Als Gast, ohne Konto, verarbeitet GameRadar keine
        Profildaten von dir.
      </p>
    ),
  },
  {
    id: 'daten',
    title: '3. Welche Daten wir verarbeiten',
    body: (
      <>
        <p>Wenn du ein Konto hast, verarbeiten wir diese Daten:</p>
        <ul aria-label="Verarbeitete Daten">
          <li>
            <strong>Konto:</strong> Nickname, E-Mail-Adresse, Art der Anmeldung (E-Mail oder
            Google), dein Passwort nur als sicherer Hash (nicht im Klartext), Geburtsjahr, die
            Angabe, ob die Eltern zugestimmt haben, deine Rolle (zum Beispiel Administration) und
            der Zeitpunkt der Registrierung.
          </li>
          <li>
            <strong>Profil (freiwillig):</strong> Bezirk, Kurzbeschreibung, Foto (höchstens 5 MB,
            wird auf dem Server verkleinert) und bevorzugte Sportarten.
          </li>
          <li>
            <strong>Spielzeiten:</strong> Ort, Sportart, Start und Ende der Zeiten, die du
            ankündigst, und die Teilnahme an Spielzeiten anderer.
          </li>
          <li>
            <strong>Warteliste:</strong> Ort, Sportart und dein bevorzugter Zeitraum.
          </li>
          <li>
            <strong>Einladungen:</strong> wer wen zu welchem Ort, welcher Sportart und welcher Zeit
            eingeladen hat, und die Antwort.
          </li>
          <li>
            <strong>Spiele und Ergebnisse:</strong> Ort, Sportart, Zeit, Ergebnis, wer es
            eingetragen und bestätigt hat, und ob ein Spiel strittig ist.
          </li>
          <li>
            <strong>Ranking:</strong> dein Level je Sportart (bzw. ELO bei Schach), deine
            Einstufungsanfragen mit Begründung, die Bewertungen deiner Gegenseite und das Protokoll
            jeder Änderung.
          </li>
          <li>
            <strong>Events:</strong> Events, die du erstellst, und deine Teilnahmen.
          </li>
          <li>
            <strong>Chat:</strong> Chatnachrichten (Text, Absender, Zeitpunkt) und die Personen, die
            du blockierst.
          </li>
          <li>
            <strong>Lieblingsplätze:</strong> die Orte, die du markierst.
          </li>
          <li>
            <strong>Meldungen:</strong> deine Meldungen (wer, was, Grund, Bearbeitungsstatus) und
            Meldungen über dich.
          </li>
          <li>
            <strong>Push-Abonnement:</strong> wenn du Web-Push erlaubst, die technische Adresse des
            Push-Dienstes deines Browsers und die Schlüssel, die zum Zustellen nötig sind.
          </li>
        </ul>
        <p>
          <Placeholder>
            Server-Logdateien (zum Beispiel IP-Adresse, Zeitpunkt, Fehlermeldungen; Standortangaben
            dürfen darin nicht gespeichert werden): Umfang, Zweck und Speicherdauer festlegen
          </Placeholder>
        </p>
        <p>
          Deinen <strong>genauen Standort</strong> speichern wir nicht (siehe Abschnitt 6).
        </p>
      </>
    ),
  },
  {
    id: 'zwecke',
    title: '4. Zwecke und Rechtsgrundlagen',
    body: (
      <>
        <p>Wir verarbeiten deine Daten zu diesen Zwecken und auf diesen Rechtsgrundlagen:</p>
        <ul aria-label="Zwecke und Rechtsgrundlagen">
          <li>
            <strong>
              Konto, Anmeldung, Profil, Spielzeiten, Warteliste, Einladungen, Chat, Events,
              Ergebnisse, Ranking, Lieblingsplätze und E-Mail-Benachrichtigungen:
            </strong>{' '}
            Wir brauchen sie, um die App zu betreiben und das Nutzungsverhältnis mit dir zu
            erfüllen. Rechtsgrundlage: Art. 6 Abs. 1 lit. b {GDPR} (Vertrag bzw. vorvertragliche
            Maßnahmen). Das gilt auch für die Anmeldung mit Google, wenn du diese Anmeldeart wählst.
          </li>
          <li>
            <strong>
              Zustimmung der Eltern (unter 14 Jahren), Standortfreigabe im Browser,
              Web-Push-Benachrichtigungen und freiwillige Profilangaben wie das Foto:
            </strong>{' '}
            Rechtsgrundlage: Art. 6 Abs. 1 lit. a {GDPR} (Einwilligung). Du kannst sie jederzeit
            widerrufen (siehe Abschnitt 11).
          </li>
          <li>
            <strong>Sicherheit und Fairness:</strong> Schutz vor Missbrauch und Spam (zum Beispiel
            Begrenzung der Anfragen), Moderation gemeldeter Inhalte, Schutz Minderjähriger durch
            Blockieren und Melden, Erkennung auffälliger Muster beim Ranking, Fehlerprotokollierung
            und Datensicherung. Rechtsgrundlage: Art. 6 Abs. 1 lit. f {GDPR} (berechtigte Interessen
            am sicheren und fairen Betrieb der App). Du kannst dem widersprechen (siehe Abschnitt
            11).
          </li>
        </ul>
        <p>
          <Placeholder>
            Rechtsgrundlagen und Zuordnung vor der Veröffentlichung rechtlich prüfen lassen
          </Placeholder>
        </p>
      </>
    ),
  },
  {
    id: 'kinder',
    title: '5. Kinder und Jugendliche',
    body: (
      <>
        <p>
          GameRadar hat kein Mindestalter. Für Personen unter 14 Jahren ist nach § 4 Abs. 4 DSG die
          Zustimmung der Eltern erforderlich.
        </p>
        <p>
          Bei der Registrierung fragen wir dein Geburtsjahr ab. Ist der Unterschied zwischen dem
          aktuellen Jahr und deinem Geburtsjahr höchstens {PARENTAL_CONSENT_MAX_AGE} Jahre, musst du
          bestätigen, dass deine Eltern zugestimmt haben. Weil wir nur das Geburtsjahr kennen,
          verlangen wir die Bestätigung im Zweifel eher einmal zu viel als zu wenig.
        </p>
        <p>
          Zum Schutz Minderjähriger kannst du im Chat andere blockieren und Nachrichten melden.
          Gemeldete Inhalte werden moderiert.
        </p>
      </>
    ),
  },
  {
    id: 'standort',
    title: '6. Standort',
    body: (
      <p>
        Für „Orte in meiner Nähe“ und den Entfernungsfilter nutzt GameRadar den Standort deines
        Geräts. Das passiert nur, wenn du es erlaubst: Zuerst erklärt dir die App, wofür, dann fragt
        dein Browser. Der Standort liegt nur im Arbeitsspeicher des Browsers, solange du die App
        nutzt. Für die Entfernungsanzeige senden wir ihn, auf wenige Meter gerundet, mit der
        Suchanfrage an unseren Server, der die Entfernung berechnet.{' '}
        <strong>Er wird nicht gespeichert</strong>, weder im Browser noch in der Datenbank. Du
        kannst die Freigabe jederzeit in den Einstellungen deines Browsers zurücknehmen.
      </p>
    ),
  },
  {
    id: 'browser',
    title: '7. Speicherung im Browser und Cache',
    body: (
      <>
        <p>
          GameRadar nutzt keine Werbe- und keine Tracking-Cookies. Im Browser speichert die App:
        </p>
        <ul aria-label="Speicherung im Browser">
          <li>
            <code>{THEME_STORAGE_KEY}</code> (lokaler Speicher): deine Design-Wahl (Hell oder
            Dunkel). Ist „System“ eingestellt, wird nichts gespeichert.
          </li>
          <li>
            <code>{ONBOARDING_STORAGE_KEY}</code> (lokaler Speicher): merkt sich, dass du die
            Einführung beim ersten Start gesehen hast.
          </li>
          <li>
            Ein <strong>Anmelde-Cookie</strong> (technisch notwendig): Wenn du dich anmeldest, hält
            ein Cookie deine Anmeldung aufrecht. Es ist für den Betrieb nötig und wird beim Abmelden
            entfernt. Das kurzlebige Zugriffstoken liegt nur im Arbeitsspeicher des Browsers.
          </li>
        </ul>
        <p>
          Diese Speicherungen sind technisch notwendig bzw. dienen nur deiner Bedienung. Sie
          enthalten keine Profildaten.
        </p>
        <p>
          <strong>Cache der App (PWA):</strong> Ein Service Worker speichert App-Dateien,
          Kartenausschnitte und zuletzt geladene Orte im Cache deines Browsers, damit GameRadar
          schnell startet und bei schlechtem Empfang nutzbar bleibt. Bei Verbindungsabbrüchen werden
          Aktionen und Chatnachrichten kurz zwischengespeichert und erneut gesendet. Du kannst diese
          Daten jederzeit in den Browser-Einstellungen löschen.
        </p>
      </>
    ),
  },
  {
    id: 'empfaenger',
    title: '8. Empfänger und Dienste',
    body: (
      <>
        <ul aria-label="Empfänger und Dienste">
          <li>
            <strong>Google:</strong> nur wenn du „Mit Google anmelden“ wählst. Die Anmeldung läuft
            über Googles Dienst (OAuth 2.0). Dabei verarbeitet Google deine Anmeldung nach eigenen
            Datenschutzbestimmungen. <Placeholder>Übermittlung in Drittländer prüfen</Placeholder>
          </li>
          <li>
            <strong>Push-Dienste der Browser-Hersteller:</strong> nur wenn du Web-Push erlaubst.
            Benachrichtigungen werden über den Push-Dienst deines Browsers zugestellt.
          </li>
          <li>
            <strong>Kartenkacheln:</strong> Die Kartenkacheln liefert GameRadar von einem eigenen
            Server aus. Dafür werden keine Daten an einen Kartenanbieter übermittelt.{' '}
            <Placeholder>
              Falls ein anderer Kartenanbieter konfiguriert wird: hier ergänzen
            </Placeholder>
          </li>
          <li>
            <strong>Hosting:</strong>{' '}
            <Placeholder>
              Hosting-Anbieter, Standort der Server und Auftragsverarbeitungsvertrag
            </Placeholder>
          </li>
          <li>
            <strong>E-Mail-Versand:</strong>{' '}
            <Placeholder>
              E-Mail-Dienstleister für Benachrichtigungen und Passwort-Zurücksetzung
            </Placeholder>
          </li>
        </ul>
        <p>
          Eine Weitergabe an weitere Empfänger ist nicht vorgesehen.{' '}
          <Placeholder>Gesetzliche Auskunftspflichten gegenüber Behörden prüfen</Placeholder>
        </p>
      </>
    ),
  },
  {
    id: 'speicherdauer',
    title: '9. Speicherdauer',
    body: (
      <>
        <ul aria-label="Speicherdauer">
          <li>
            <strong>Spielzeiten, Wartelisteneinträge und Events:</strong> Abgelaufene Einträge
            werden nach {EXPIRED_ENTRIES_RETENTION_DAYS} Tagen gelöscht.
          </li>
          <li>
            <strong>Chatnachrichten:</strong> werden {CHAT_RETENTION_DAYS} Tage nach dem Spiel
            gelöscht.
          </li>
          <li>
            <strong>Backups:</strong> Wir sichern die Datenbank täglich. Backups werden{' '}
            {BACKUP_RETENTION_DAYS} Tage aufbewahrt. Gelöschte Daten können deshalb noch bis zu{' '}
            {BACKUP_RETENTION_DAYS} Tage in Backups enthalten sein.
          </li>
          <li>
            <strong>Ergebnisse und Bewertungen:</strong> bleiben für das Ranking erhalten.
          </li>
          <li>
            <strong>Dein Konto:</strong> bleibt bis du es löschst. Beim Löschen werden das Konto und
            deine personenbezogenen Daten entfernt. Deine Ergebnisse bleiben{' '}
            <strong>anonymisiert</strong> erhalten.
          </li>
        </ul>
        <p>
          <Placeholder>
            Speicherdauer für Einstufungsanfragen, Meldungen, Level-Protokoll und Server-Logdateien
            festlegen
          </Placeholder>
        </p>
      </>
    ),
  },
  {
    id: 'sichtbarkeit',
    title: '10. Wer sieht was?',
    body: (
      <ul>
        <li>
          Öffentlich sichtbar ist nur dein <strong>Nickname</strong>, nicht dein Klarname und nicht
          deine E-Mail-Adresse.
        </li>
        <li>
          Gäste (ohne Konto) sehen Karte, Orte und Events, aber keine Personen, Spielzeiten oder
          Wartelisten.
        </li>
        <li>
          Auf einer Warteliste sehen Namen und Level nur Personen, die selbst auf dieser Warteliste
          stehen. Alle anderen Angemeldeten sehen nur die Anzahl.
        </li>
        <li>
          Die Administration kann zur Moderation und zur Prüfung von Einstufungsanfragen, Meldungen
          und strittigen Ergebnissen auf die dafür nötigen Daten zugreifen.
        </li>
      </ul>
    ),
  },
  {
    id: 'rechte',
    title: '11. Deine Rechte',
    body: (
      <>
        <p>Du hast nach der {GDPR} das Recht auf:</p>
        <ul aria-label="Rechte">
          <li>Auskunft über deine Daten (Art. 15),</li>
          <li>Berichtigung falscher Daten (Art. 16),</li>
          <li>Löschung (Art. 17),</li>
          <li>Einschränkung der Verarbeitung (Art. 18),</li>
          <li>Datenübertragbarkeit (Art. 20),</li>
          <li>Widerspruch gegen Verarbeitungen aus berechtigtem Interesse (Art. 21),</li>
          <li>
            Widerruf einer Einwilligung (Art. 7 Abs. 3). Der Widerruf gilt für die Zukunft. Push und
            Standort schaltest du im Browser bzw. in den Einstellungen ab.
          </li>
        </ul>
        <p>
          Dein Konto samt personenbezogenen Daten kannst du in den Einstellungen selbst löschen. Für
          alle anderen Anliegen schreib an die Kontaktadresse in Abschnitt 1.
        </p>
        <p>
          <strong>Beschwerderecht:</strong> Du kannst dich bei der {DATA_PROTECTION_AUTHORITY}{' '}
          (dsb.gv.at) beschweren, wenn du meinst, dass deine Daten rechtswidrig verarbeitet werden.
        </p>
      </>
    ),
  },
  {
    id: 'sicherheit',
    title: '12. Sicherheit',
    body: (
      <ul>
        <li>
          Die Übertragung zwischen deinem Gerät und GameRadar ist verschlüsselt (HTTPS/TLS), auch im
          Chat.
        </li>
        <li>Passwörter speichern wir nur als sicheren Hash.</li>
        <li>Die Anmeldung mit Google läuft über OAuth 2.0.</li>
        <li>
          Wir schützen die App vor gängigen Angriffen und begrenzen Anfragen, zum Beispiel bei
          Einladungen, im Chat und bei Events.
        </li>
      </ul>
    ),
  },
  {
    id: 'berechnungen',
    title: '13. Automatische Berechnungen',
    body: (
      <p>
        Bei Schach wird deine ELO nach jedem bestätigten Spiel automatisch berechnet. Eine
        automatisierte Entscheidung mit rechtlicher Wirkung findet nicht statt. Wie das Ranking
        funktioniert, erklärt die <InlineLink to={HELP_PATH}>Hilfe</InlineLink>.
      </p>
    ),
  },
];
