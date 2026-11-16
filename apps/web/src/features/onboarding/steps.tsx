import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { DEFAULT_SPORTS } from '@gameradar/shared';
import {
  Bell,
  CalendarClock,
  Hourglass,
  MapPinned,
  MessageCircle,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import { SportBadge } from '../../components/SportBadge';
import { HELP_PATH } from '../../app/paths';
import { buttonStyles } from '../../components/ui/Button';
import { RankDemo } from './RankDemo';

/** Marks the whole animated block of a step; its children with `data-motion-item` stagger in. */
const ITEM = { 'data-motion-item': '' } as const;

export type StepProps = {
  /** Called right before the introduction is left (marks it as seen). */
  onLeave: () => void;
};

export type OnboardingStep = {
  id: string;
  title: string;
  Body: (props: StepProps) => ReactNode;
};

function FeatureList({ items }: { items: { icon: LucideIcon; title: string; text: ReactNode }[] }) {
  return (
    <ul className="mt-4 flex flex-col gap-3">
      {items.map(({ icon: Icon, title, text }) => (
        <li key={title} {...ITEM} className="flex gap-3 rounded-xl border border-border p-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
            <Icon aria-hidden="true" className="size-6" />
          </span>
          <span>
            <span className="block font-bold">{title}</span>
            <span className="block text-fg-muted">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function SpotsStep() {
  return (
    <>
      <p {...ITEM} className="text-lg">
        Auf der Karte von Wien findest du Plätze zum Spielen: Ballspielplätze, Basketballplätze,
        Tischtennis- und Schachtische.
      </p>
      <p {...ITEM} className="mt-3 text-fg-muted">
        Mit dem Filter zeigst du nur die Sportart, die dich interessiert. Jede Sportart hat ihr
        eigenes Zeichen:
      </p>
      <ul {...ITEM} aria-label="Sportarten" className="mt-4 flex flex-wrap gap-2">
        {DEFAULT_SPORTS.map((sport) => (
          <li key={sport.key}>
            <SportBadge sport={sport} />
          </li>
        ))}
      </ul>
      <p {...ITEM} className="mt-4 flex items-center gap-2 text-fg-muted">
        <MapPinned aria-hidden="true" className="size-5 shrink-0 text-accent" />
        Tippe auf einen Ort, um Details und Spielzeiten zu sehen.
      </p>
    </>
  );
}

function ArrangeStep() {
  return (
    <>
      <p {...ITEM} className="text-lg">
        Du musst nicht allein spielen. So verabredest du dich:
      </p>
      <FeatureList
        items={[
          {
            icon: CalendarClock,
            title: 'Spielzeit ankündigen',
            text: 'Sag z. B. „Ich will heute um 18 Uhr hier spielen“.',
          },
          {
            icon: Hourglass,
            title: 'Warteliste',
            text: 'Trag dich ein, wenn du jemanden zum Spielen suchst.',
          },
          {
            icon: UserPlus,
            title: 'Einladen',
            text: 'Lade eine Person von der Warteliste zu einem Spiel ein.',
          },
          {
            icon: MessageCircle,
            title: 'Chat',
            text: 'Nimmt die Person an, stimmt ihr die Details im Chat ab.',
          },
        ]}
      />
    </>
  );
}

function LevelStep() {
  return (
    <>
      <p {...ITEM} className="text-lg">
        In jeder Sportart gibt es 4 Stufen: Anfänger, Fortgeschritten, Sehr gut und Profi. Jede
        Stufe hat 10 Levels.
      </p>
      <p {...ITEM} className="mt-3">
        <strong>So startest du:</strong> Du stellst eine Einstufungsanfrage mit einer kurzen
        Begründung. Ein Admin prüft sie. Danach startest du in Level 1 deiner Stufe.
      </p>
      <p {...ITEM} className="mt-3">
        <strong>Einzelsportarten (z. B. Tischtennis):</strong> Nach jedem bestätigten Spiel bewertet
        dich dein Gegner. „Zu niedrig eingestuft“ bringt +1, „richtig eingestuft“ ±0, „zu hoch
        eingestuft“ −1. Von Level 10 geht es weiter in Level 1 der nächsten Stufe.
      </p>
      <div {...ITEM} className="mt-4">
        <RankDemo />
      </div>
      <p {...ITEM} className="mt-4 text-fg-muted">
        <strong className="text-fg">Teamsportarten</strong> (Basketball, Fußball, Volleyball,
        Frisbee): Dein Level zeigt, wie gut du spielst. Es wird nicht nach Spielen bewertet.
      </p>
      <p {...ITEM} className="mt-2 text-fg-muted">
        <strong className="text-fg">Schach:</strong> Statt eines Levels hast du eine ELO-Zahl. Sie
        ändert sich automatisch nach Sieg, Remis oder Niederlage.
      </p>
    </>
  );
}

function StartStep({ onLeave }: StepProps) {
  return (
    <>
      <p {...ITEM} className="text-lg">
        Mit einem Konto kannst du dich verabreden, chatten und deinen Rang aufbauen. Als Gast siehst
        du die Karte und die Orte.
      </p>
      <div {...ITEM} className="mt-5 flex flex-col gap-3">
        <Link to="/registrieren" onClick={onLeave} className={buttonStyles('primary', 'lg')}>
          Konto erstellen
        </Link>
        <Link to="/anmelden" onClick={onLeave} className={buttonStyles('secondary', 'lg')}>
          Anmelden
        </Link>
        <Link to="/" onClick={onLeave} className={buttonStyles('ghost', 'lg')}>
          Erst mal umsehen
        </Link>
      </div>
      <p {...ITEM} className="mt-5 flex gap-2 rounded-xl bg-info-soft p-3 text-info">
        <Bell aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <span>
          Standort und Benachrichtigungen fragen wir erst später und nur dann, wenn du sie brauchst.
          Vorher erklären wir dir, wofür.
        </span>
      </p>
      <p {...ITEM} className="mt-4 text-center text-sm text-fg-muted">
        Fragen?{' '}
        <Link to={HELP_PATH} onClick={onLeave} className="font-semibold text-accent underline">
          Zur Hilfe
        </Link>
      </p>
    </>
  );
}

export const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  { id: 'spots', title: 'Spielorte finden', Body: SpotsStep },
  { id: 'arrange', title: 'Verabreden', Body: ArrangeStep },
  { id: 'level', title: 'Dein Level', Body: LevelStep },
  { id: 'start', title: "Los geht's", Body: StartStep },
];
