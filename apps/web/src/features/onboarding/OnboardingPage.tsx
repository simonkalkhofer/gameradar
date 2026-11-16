import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import SplitText from '../../components/reactbits/SplitText/SplitText';
import {
  DISTANCE,
  DURATION,
  EASE,
  Observer,
  STAGGER,
  gsap,
  useGSAP,
  useMotion,
} from '../../lib/motion';
import { OnboardingBackground } from './OnboardingBackground';
import { ONBOARDING_STEPS } from './steps';
import { markOnboardingDone } from './storage';

const LAST_INDEX = ONBOARDING_STEPS.length - 1;
const TOTAL = ONBOARDING_STEPS.length;

/** Elements that handle Enter/Space themselves; the global "Enter = next" must not hijack them. */
const NATIVE_ACTIVATION = 'a, button, input, select, textarea, summary, [role="button"]';

/**
 * First-start introduction in four steps (SRS 4.2.8). Full-screen layout without the bottom
 * navigation. Keyboard: arrow keys, Enter (next), Esc (skip). Touch: swipe via GSAP Observer.
 * Leaving the introduction in any way (finish, skip, a link in the last step) marks it as seen.
 */
export function OnboardingPage() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const direction = useRef<1 | -1>(1);
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const step = ONBOARDING_STEPS[index]!;
  const progressText = `Schritt ${index + 1} von ${TOTAL}`;

  const goTo = (target: number) => {
    const next = Math.min(LAST_INDEX, Math.max(0, target));
    if (next === index) return;
    direction.current = next > index ? 1 : -1;
    setIndex(next);
  };
  const leave = () => markOnboardingDone();
  const skip = () => {
    leave();
    void navigate('/');
  };

  // Always call the latest handlers from document/Observer listeners that are set up only once.
  const actions = useRef({ next: () => {}, previous: () => {}, skip: () => {} });
  actions.current = { next: () => goTo(index + 1), previous: () => goTo(index - 1), skip };

  // New step: focus the heading so keyboard and screen reader users start at the new content.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [index]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const nativeTarget =
        event.target instanceof Element && event.target.closest(NATIVE_ACTIVATION) !== null;
      switch (event.key) {
        case 'ArrowRight':
          actions.current.next();
          break;
        case 'ArrowLeft':
          actions.current.previous();
          break;
        case 'Escape':
          actions.current.skip();
          break;
        case 'Enter':
          if (nativeTarget) return;
          actions.current.next();
          break;
        default:
          return;
      }
      event.preventDefault();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Swipe left = next, swipe right = back (touch only, so text selection with a mouse is untouched).
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      let handled = false;
      const observer = Observer.create({
        target: root,
        type: 'touch',
        tolerance: 60,
        lockAxis: true,
        onPress: () => {
          handled = false;
        },
        onLeft: () => {
          if (handled) return;
          handled = true;
          actions.current.next();
        },
        onRight: () => {
          if (handled) return;
          handled = true;
          actions.current.previous();
        },
      });
      return () => observer.kill();
    },
    { scope: rootRef },
  );

  // Step change: content slides in from the side it came from, its items follow in a short stagger.
  // With reduced motion nothing moves. Content is never hidden by CSS; `from` tweens end in the
  // natural state, and reverting (next click, unmount) jumps straight there.
  useMotion(
    ({ reduced }) => {
      const content = contentRef.current;
      if (reduced || !content) return;
      const items = gsap.utils.toArray<HTMLElement>('[data-motion-item]', content);
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.from(
        content,
        { x: direction.current * DISTANCE.step, opacity: 0, duration: DURATION.base },
        0,
      );
      if (items.length > 0) {
        tl.from(
          items,
          {
            y: DISTANCE.small,
            opacity: 0,
            duration: DURATION.base,
            stagger: { amount: Math.min(0.2, STAGGER * items.length) },
          },
          0.05,
        );
      }
    },
    { scope: contentRef, dependencies: [index] },
  );

  return (
    <div
      ref={rootRef}
      className="relative isolate flex min-h-dvh touch-pan-y flex-col bg-bg pl-[var(--safe-left)] pr-[var(--safe-right)]"
    >
      <title>Willkommen – GameRadar</title>
      <OnboardingBackground />

      <header className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-4 pt-[max(0.75rem,var(--safe-top))]">
        <div className="flex-1">
          <p className="text-sm font-semibold text-fg-muted">{progressText}</p>
          <div
            role="progressbar"
            aria-label="Fortschritt der Einführung"
            aria-valuemin={1}
            aria-valuemax={TOTAL}
            aria-valuenow={index + 1}
            aria-valuetext={progressText}
            className="mt-1.5 flex gap-1.5"
          >
            {ONBOARDING_STEPS.map((item, position) => (
              <span
                key={item.id}
                aria-hidden="true"
                className={`h-1.5 flex-1 rounded-full transition-colors duration-150 ${
                  position <= index ? 'bg-accent' : 'bg-border-strong'
                }`}
              />
            ))}
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={skip}>
          Überspringen
        </Button>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-4">
        <div ref={contentRef}>
          <Card elevation="raised" className="p-5 sm:p-7">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-3xl leading-snug font-extrabold tracking-tight"
            >
              <SplitText
                key={step.id}
                text={step.title}
                tag="span"
                splitType="words"
                textAlign="left"
                duration={DURATION.large}
                delay={60}
                className="py-1"
              />
            </h1>
            <div className="mt-3">
              <step.Body onLeave={leave} />
            </div>
          </Card>
        </div>
        <p role="status" className="sr-only">
          {`${progressText}: ${step.title}`}
        </p>
      </main>

      <footer className="sticky bottom-0 border-t border-border bg-surface pb-[max(0.75rem,var(--safe-bottom))]">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 pt-3">
          {index > 0 ? (
            <Button variant="secondary" onClick={() => goTo(index - 1)}>
              <ArrowLeft aria-hidden="true" className="size-5" />
              Zurück
            </Button>
          ) : (
            <span />
          )}
          {index < LAST_INDEX ? (
            <Button onClick={() => goTo(index + 1)}>
              Weiter
              <ArrowRight aria-hidden="true" className="size-5" />
            </Button>
          ) : null}
        </div>
      </footer>
    </div>
  );
}
