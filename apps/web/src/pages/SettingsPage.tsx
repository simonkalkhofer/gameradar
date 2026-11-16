import { Link } from 'react-router';
import { CircleHelp, ShieldCheck, Sparkles } from 'lucide-react';
import { HELP_PATH, PRIVACY_PATH } from '../app/paths';
import { useTheme } from '../app/ThemeProvider';
import { THEME_LABELS_DE, THEME_PREFERENCES } from '../app/theme';
import { buttonStyles } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';

const THEME_HINTS: Record<(typeof THEME_PREFERENCES)[number], string> = {
  system: 'Folgt der Einstellung deines Geräts.',
  light: 'Immer das helle Design.',
  dark: 'Immer das dunkle Design.',
};

export function SettingsPage() {
  const { preference, setPreference } = useTheme();

  return (
    <div className="mx-auto max-w-3xl p-5 pt-8">
      <PageHeader title="Einstellungen" description="Passe GameRadar an dich an." />
      <Card as="section" aria-labelledby="theme-heading" className="mt-6">
        <fieldset>
          <legend id="theme-heading" className="text-lg font-extrabold tracking-tight">
            Design
          </legend>
          <div className="mt-3 flex flex-col gap-2">
            {THEME_PREFERENCES.map((option) => (
              <label
                key={option}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border-2 border-border-strong px-4 py-2 has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring"
              >
                <input
                  type="radio"
                  name="theme"
                  value={option}
                  checked={preference === option}
                  onChange={() => setPreference(option)}
                  className="size-5 shrink-0 accent-[var(--color-accent)]"
                />
                <span>
                  <span className="block font-semibold">{THEME_LABELS_DE[option]}</span>
                  <span className="block text-sm text-fg-muted">{THEME_HINTS[option]}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </Card>
      <Card as="section" aria-labelledby="intro-heading" className="mt-4">
        <h2 id="intro-heading" className="text-lg font-extrabold tracking-tight">
          Einführung
        </h2>
        <p className="mt-1 text-fg-muted">
          Die Kurzeinführung zeigt dir in vier Schritten, wie GameRadar und das Ranking
          funktionieren.
        </p>
        <Link to="/willkommen" className={`mt-3 ${buttonStyles('secondary', 'md')}`}>
          <Sparkles aria-hidden="true" className="size-5" />
          Einführung erneut ansehen
        </Link>
      </Card>
      <Card as="section" aria-labelledby="info-heading" className="mt-4">
        <h2 id="info-heading" className="text-lg font-extrabold tracking-tight">
          Hilfe und Datenschutz
        </h2>
        <p className="mt-1 text-fg-muted">
          Antworten auf häufige Fragen und die Informationen zu deinen Daten.
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link to={HELP_PATH} className={buttonStyles('secondary', 'md')}>
            <CircleHelp aria-hidden="true" className="size-5" />
            Hilfe & FAQ
          </Link>
          <Link to={PRIVACY_PATH} className={buttonStyles('secondary', 'md')}>
            <ShieldCheck aria-hidden="true" className="size-5" />
            Datenschutz
          </Link>
        </div>
      </Card>
    </div>
  );
}
