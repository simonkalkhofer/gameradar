import { DEFAULT_SPORTS } from '@gameradar/shared';

/** Fixed positions (in the 200x200 viewBox) of the decorative "blips", one per default sport. */
const BLIP_POSITIONS: ReadonlyArray<readonly [number, number]> = [
  [132, 58],
  [66, 78],
  [118, 128],
  [150, 104],
  [84, 140],
  [102, 44],
];

/**
 * Decorative radar graphic: rings, crosshair, sweep and one blip per sport.
 * Static (no animation), purely decorative (`aria-hidden`). Uses token colors only.
 */
export function RadarMotif({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
      className={`text-accent ${className}`.trim()}
    >
      <defs>
        <radialGradient
          id="radar-sweep-fade"
          cx="100"
          cy="100"
          r="96"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="currentColor" stopOpacity="0.5" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1">
        <circle cx="100" cy="100" r="96" />
        <circle cx="100" cy="100" r="72" />
        <circle cx="100" cy="100" r="48" />
        <circle cx="100" cy="100" r="24" />
        <path d="M100 4V196M4 100H196" strokeOpacity="0.25" />
      </g>
      <path d="M100 100 L100 4 A96 96 0 0 1 168 32 Z" fill="url(#radar-sweep-fade)" />
      <path d="M100 100 L100 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {DEFAULT_SPORTS.map((sport, index) => {
        const [cx, cy] = BLIP_POSITIONS[index % BLIP_POSITIONS.length]!;
        return (
          <circle
            key={sport.key}
            cx={cx}
            cy={cy}
            r="5"
            fill={sport.color}
            stroke="var(--color-bg)"
            strokeWidth="2"
          />
        );
      })}
      <circle cx="100" cy="100" r="4" fill="currentColor" />
    </svg>
  );
}
