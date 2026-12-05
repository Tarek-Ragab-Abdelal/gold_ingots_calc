// Shared UI primitives: one line-icon set (24px grid, 1.5 stroke) and the
// hallmark tag used wherever a gold karat is shown.

const PATHS = {
  refresh: ['M20 11a8 8 0 0 0-14.6-4.5L4 8', 'M4 3.5V8h4.5', 'M4 13a8 8 0 0 0 14.6 4.5L20 16', 'M20 20.5V16h-4.5'],
  history: ['M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5', 'M3.5 3.5v5h5', 'M12 7.5V12l3 2'],
  share: ['M8.2 10.9l7.6-4.3', 'M8.2 13.1l7.6 4.3'],
  sun: ['M12 2.5v2', 'M12 19.5v2', 'M4.6 4.6l1.4 1.4', 'M18 18l1.4 1.4', 'M2.5 12h2', 'M19.5 12h2', 'M4.6 19.4L6 18', 'M18 6l1.4-1.4'],
  moon: ['M20 14.6A8 8 0 1 1 9.4 4a6.5 6.5 0 0 0 10.6 10.6z'],
  copy: ['M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2'],
  bookmark: ['M6.5 4h11v16l-5.5-3.8L6.5 20z'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  arrowBack: ['M19 12H5', 'M11 6l-6 6 6 6'],
  info: ['M12 11v5', 'M12 8h.01'],
  alert: ['M12 4l9.5 16h-19z', 'M12 10v4', 'M12 17h.01'],
  external: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'],
} as const;

export type IconName = keyof typeof PATHS;

const EXTRA: Partial<Record<IconName, React.ReactNode>> = {
  share: (
    <>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
    </>
  ),
  sun: <circle cx="12" cy="12" r="4" />,
  copy: <rect x="8" y="8" width="12" height="12" rx="2" />,
  info: <circle cx="12" cy="12" r="9" />,
};

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  /** Mirror in right-to-left layouts (arrows, chevrons). */
  directional?: boolean;
}

export function Icon({ name, size = 16, className, directional }: Readonly<IconProps>) {
  const cls = ['icon', directional ? 'icon-directional' : '', className ?? ''].filter(Boolean).join(' ');
  return (
    <svg
      className={cls}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {EXTRA[name]}
      {PATHS[name].map(d => <path key={d} d={d} />)}
    </svg>
  );
}

export type Karat = '18' | '21' | '24';

/** Work out the karat from a product id or name. Ingots and ounces are 24K, pounds are 21K. */
export function karatOf(idOrName: string | undefined | null): Karat | null {
  if (!idOrName) return null;
  const s = idOrName.toLowerCase();
  const m = /(18|21|24)\s*k/.exec(s);
  if (m) return m[1] as Karat;
  if (/ingot|ounce|سبيكة|أونصة/.test(s)) return '24';
  if (/pound|جنيه/.test(s)) return '21';
  return null;
}

/** The hallmark: a small struck stamp with the karat number, the app's signature detail. */
export function Hallmark({ karat, label }: Readonly<{ karat: Karat; label?: string }>) {
  return (
    <span className="hallmark" aria-label={label}>
      <span className="hallmark-num">{karat}</span>
      <span className="hallmark-k">K</span>
    </span>
  );
}
