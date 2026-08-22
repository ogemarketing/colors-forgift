type Props = {
  className?: string;
  /** stroke colour token class, e.g. "text-orange" */
  style?: React.CSSProperties;
  variant?: 1 | 2 | 3;
  "aria-hidden"?: boolean;
};

/**
 * Minimal hand-drawn butterfly derived from the Colors brand mark.
 * Used as the recurring decorative element across the site.
 */
export function Butterfly({ className = "", style, variant = 1 }: Props) {
  if (variant === 2) {
    return (
      <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden="true" fill="none">
        <path
          d="M32 40c-4 8-14 12-20 7-5-4-3-13 4-16-6-1-9-7-6-11 4-5 15-2 22 8"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M32 40c4 8 14 12 20 7 5-4 3-13-4-16 6-1 9-7 6-11-4-5-15-2-22 8"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M32 40V26M32 22c-2-6-6-8-8-10M32 22c2-6 6-8 8-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (variant === 3) {
    return (
      <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden="true" fill="currentColor">
        <path d="M32 34c-3 6-11 12-17 9s-4-13 2-15c-4-3-4-9 1-10 6-1 12 6 14 12Z" />
        <path d="M32 34c3 6 11 12 17 9s4-13-2-15c4-3 4-9-1-10-6-1-12 6-14 12Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden="true" fill="none">
      <path
        d="M31 38c-2 10-12 17-20 13-7-4-6-14 1-17-7-2-9-9-4-13 7-5 20 4 23 15"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M33 38c2 10 12 17 20 13 7-4 6-14-1-17 7-2 9-9 4-13-7-5-20 4-23 15"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 38V24M32 22c-1-7-4-10-8-12M32 22c1-7 4-10 8-12"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Field of drifting butterflies for section backgrounds. */
export function ButterflyField({ count = 5 }: { count?: number }) {
  const colors = ["text-orange", "text-pink", "text-turquoise", "text-lavender", "text-lime"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <Butterfly
          key={i}
          variant={((i % 3) + 1) as 1 | 2 | 3}
          className={`absolute animate-flutter opacity-30 ${colors[i % colors.length]}`}
          style={{
            width: `${18 + ((i * 13) % 26)}px`,
            top: `${(i * 27) % 85}%`,
            left: `${(i * 41) % 90}%`,
            animationDelay: `${i * 0.9}s`,
            animationDuration: `${6 + (i % 4)}s`,
          }}
        />
      ))}
    </div>
  );
}
