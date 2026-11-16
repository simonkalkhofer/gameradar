import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { X } from 'lucide-react';
import type { SportDto, VenueListItemDto } from '@gameradar/shared';
import { Badge } from '../../components/ui/Badge';
import { buttonStyles } from '../../components/ui/Button';
import { IconButton } from '../../components/ui/IconButton';
import { DISTANCE, DURATION, EASE, gsap, useMotion } from '../../lib/motion';
import { VenueFacts, VenueSportBadges, sportsOfVenue } from './VenueParts';

export type VenuePreviewCardProps = {
  venue: VenueListItemDto;
  sportsById: ReadonlyMap<string, SportDto>;
  onClose: () => void;
};

/**
 * Slim preview of the selected venue, above the bottom navigation. Not the full bottom sheet
 * (that comes with the playtime task). Esc and the close button close it; focus goes back to the
 * element that was focused when the card opened (the map).
 */
export function VenuePreviewCard({ venue, sportsById, onClose }: VenuePreviewCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  /** The animated visual: GSAP may briefly detach it, so focus lives on the outer section. */
  const surfaceRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const location = useLocation();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const close = () => {
    const opener = openerRef.current;
    onCloseRef.current();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  // Remember the opener once and move focus to the card so keyboard users reach "Details".
  useEffect(() => {
    openerRef.current = document.activeElement as HTMLElement | null;
    cardRef.current?.focus({ preventScroll: true });
  }, []);

  // Esc closes the card unless something else (an open dialog) already handled the key.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) closeRef.current();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Short entrance (transform/opacity); replays when another venue is selected.
  useMotion(
    ({ reduced }) => {
      if (!surfaceRef.current) return;
      gsap.from(
        surfaceRef.current,
        reduced
          ? { opacity: 0, duration: DURATION.fade, ease: EASE.out }
          : { opacity: 0, y: DISTANCE.step, duration: DURATION.base, ease: EASE.out },
      );
    },
    { scope: cardRef, dependencies: [venue.id] },
  );

  const sports = sportsOfVenue(venue, sportsById);
  const headingId = `preview-${venue.id}`;

  return (
    <section
      ref={cardRef}
      tabIndex={-1}
      aria-labelledby={headingId}
      className="absolute inset-x-3 bottom-3 z-20 mx-auto max-w-lg"
    >
      <div
        ref={surfaceRef}
        className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-raised"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={headingId} className="text-lg font-extrabold tracking-tight">
              {venue.name}
            </h2>
            {venue.type === 'EVENT' ? (
              <Badge tone="info" className="mt-1">
                Event
              </Badge>
            ) : null}
          </div>
          <IconButton aria-label="Vorschau schließen" onClick={close}>
            <X aria-hidden="true" className="size-6" />
          </IconButton>
        </div>
        <VenueFacts venue={venue} />
        <VenueSportBadges sports={sports} />
        <Link
          to={`/orte/${venue.id}`}
          state={{ from: `${location.pathname}${location.search}` }}
          className={`${buttonStyles('primary', 'md')} self-stretch sm:self-start`}
        >
          Details
        </Link>
      </div>
    </section>
  );
}
