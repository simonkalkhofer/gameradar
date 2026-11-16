# React Bits (übernommene Komponenten)

Diese Ordner enthalten Komponenten aus [React Bits](https://reactbits.dev) (David Haz), Variante **TS-TW**
(TypeScript + Tailwind). Lizenz: **MIT + Commons Clause** (Nutzung im eigenen Produkt erlaubt, kein Weiterverkauf der
Komponenten selbst).

## Regeln

- Neue Komponenten **nur** über den Skill `react-bits` mit dem Skript `rb-add.mjs` holen, mit absolutem `--dest`
  (`G:\Claude\Projekte\GameRadar\apps\web\src\components\reactbits`), Variante `TS-TW`, **ohne** `--install`.
  Nie aus dem Gedächtnis schreiben.
- Pakete, die eine Komponente braucht, nur nach Rückfrage installieren. Bevorzugt Komponenten ohne Zusatzpaket oder
  nur mit `gsap`. Nicht erlaubt: `motion`, `ogl`, `three` u. ä.
- Jede Anpassung steht im Dateikopf. Erlaubt: Design-Tokens statt fester Farben, `prefers-reduced-motion`,
  `aria-hidden` für Dekoration. Hintergründe dürfen die Textkontraste (WCAG AA) nicht senken und stehen bei
  reduzierter Bewegung still.

## Übernommen

| Komponente  | Paket-Abhängigkeiten laut Skript | Verwendung                                                                         | Anpassungen                                                                                                                                                                |
| ----------- | -------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ShapeGrid` | keine                            | ruhiger Hintergrund im Onboarding (`features/onboarding/OnboardingBackground.tsx`) | nur `'use client'` entfernt; Farben kommen vom Aufrufer (aufgelöste Tokens); Canvas + `requestAnimationFrame` (keine CSS-Keyframes), prüft `prefers-reduced-motion` selbst |
| `SplitText` | `gsap`, `@gsap/react`            | Überschriften im Onboarding                                                        | ScrollTrigger entfernt (Start immer beim Mounten); Reduced-Motion über `isReducedMotion()` aus `lib/motion`; Text wird nie vor der Animation versteckt                     |

## Verworfen (brauchen ein nicht freigegebenes Paket)

- `Counter`, `CountUp` (Zähler): brauchen `motion`. Ersatz: eigene GSAP-Komponente `components/ranking/AnimatedNumber.tsx`.
- `Shuffle` und `FoldText`: nutzen `ScrollTrigger`, feste Farben und blenden Text bis zur Animation aus; zu viel Anpassung.
