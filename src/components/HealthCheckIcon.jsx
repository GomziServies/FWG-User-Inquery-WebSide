import React from 'react';

const SOFT = 'var(--health-icon-soft)';
const ACCENT = 'var(--volt)';
const PAPER = 'var(--health-icon-paper)';

// Artwork is centred on (24, 24), with a common 36px drawing area.
const ICONS = {
  blood: (
    <>
      <path d="M11 12h12v23a6 6 0 0 1-12 0V12Z" fill={PAPER} />
      <path d="M14 24h6v11a3 3 0 0 1-6 0V24Z" fill={ACCENT} stroke="none" />
      <rect x="9" y="6" width="16" height="6" rx="2" fill={SOFT} />
      <path d="M17 8.5v1M19 17h4m-4 4h4" strokeWidth="1.5" />
      <path d="M34 19c-2 4-7 9-7 14a7 7 0 0 0 14 0c0-5-5-10-7-14Z" fill={SOFT} />
      <path d="M31 33a3 3 0 0 0 3 3" stroke={ACCENT} strokeWidth="2.5" />
    </>
  ),
  body: (
    <>
      <rect x="7" y="7" width="34" height="34" rx="7" fill={SOFT} />
      <path d="M13 21a11 11 0 0 1 22 0l-5 5H18l-5-5Z" fill={PAPER} />
      <path d="m24 22 4-6" strokeWidth="2" />
      <circle cx="24" cy="22" r="1.8" fill="currentColor" stroke="none" />
      <path d="M14 33h7m6 0h7" stroke={ACCENT} strokeWidth="3" />
    </>
  ),
  vitals: (
    <>
      <rect x="6" y="8" width="36" height="27" rx="4" fill={SOFT} />
      <rect x="10" y="12" width="28" height="17" rx="2" fill={PAPER} stroke="none" />
      <path d="M12 21h6l3-6 5 12 4-7 2 1h4" strokeWidth="2" />
      <path d="M20 35v6m8-6v6m-12 0h16" />
      <circle cx="36" cy="32" r="1.3" fill={ACCENT} stroke="none" />
    </>
  ),
  strength: (
    <>
      <rect x="16" y="21" width="16" height="6" rx="1" fill={PAPER} />
      <rect x="9" y="12" width="7" height="24" rx="2.5" fill={SOFT} />
      <rect x="32" y="12" width="7" height="24" rx="2.5" fill={SOFT} />
      <rect x="5" y="18" width="4" height="12" rx="1.5" fill={ACCENT} />
      <rect x="39" y="18" width="4" height="12" rx="1.5" fill={ACCENT} />
      <path d="M22 23v2m4-2v2" strokeWidth="1.2" />
    </>
  ),
  stamina: (
    <>
      <path d="M24 10V6m-4 0h8m7 9 3-3" strokeWidth="2.5" />
      <circle cx="24" cy="26" r="16" fill={PAPER} />
      <path d="M24 14a12 12 0 0 1 10.4 6" stroke={ACCENT} strokeWidth="3.5" />
      <path d="M24 18v8l6 3" strokeWidth="2" />
      <circle cx="24" cy="26" r="1.8" fill="currentColor" stroke="none" />
      <path d="M13 26h1m10 11v1" strokeWidth="1.5" />
    </>
  ),
  posture: (
    <>
      <path
        d="M12 6H6v6m30-6h6v6M6 36v6h6m30-6v6h-6"
        stroke="var(--health-icon-muted)"
        strokeWidth="1.5"
      />
      <circle cx="24" cy="10.5" r="4" fill={PAPER} />
      <path
        d="M20 18a6 6 0 0 1 8 0c1.5 1 2 2 2.7 4l3.5 9a2 2 0 0 1-3.7 1.5L28 26v6l2 8a2.2 2.2 0 0 1-4.3 1L24 35l-1.7 6a2.2 2.2 0 0 1-4.3-1l2-8v-6l-2.5 6.5a2 2 0 0 1-3.7-1.5l3.5-9c.7-2 1.2-3 2.7-4Z"
        fill={SOFT}
        strokeWidth="1.6"
      />
      <path d="M24 21v9" stroke={ACCENT} strokeWidth="3" />
      <circle cx="24" cy="32" r="1.5" fill={ACCENT} stroke="none" />
    </>
  ),
  balance: (
    <>
      <path d="M19 15c-4-4-8 2-11 9-3 7-4 14 1 16 3 1 9-2 12-5V22c0-3-1-5-2-7Z" fill={SOFT} />
      <path d="M29 15c4-4 8 2 11 9 3 7 4 14-1 16-3 1-9-2-12-5V22c0-3 1-5 2-7Z" fill={SOFT} />
      <path d="M24 6v15l-9 8m9-8 9 8" strokeWidth="2.2" />
      <path d="m15 29-4 4m4-4v6m18-6 4 4m-4-4v6" stroke={ACCENT} strokeWidth="2" />
    </>
  ),
  counselling: (
    <>
      <path d="M27 8h11a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-4l-6 5v-5h-1a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4Z" fill={SOFT} />
      <path d="m28 17 3 3 6-7" strokeWidth="2" />
      <circle cx="16" cy="20" r="5" fill={PAPER} />
      <path d="M6 40v-3a10 10 0 0 1 20 0v3H6Z" fill={SOFT} />
      <path d="M16 30v10" stroke={PAPER} strokeWidth="5" />
      <path d="M16 32v5" stroke={ACCENT} strokeWidth="2.5" />
    </>
  )
};

// Small optical corrections keep unequal silhouettes centred in the same tile.
const ICON_OFFSETS = {
  blood: 'translate(-1 .5)',
  vitals: 'translate(0 -.5)',
  stamina: 'translate(0 .15)',
  balance: 'translate(0 1)',
  counselling: 'translate(0 -.75)'
};

export default function HealthCheckIcon({ type }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="health-check-icon"
      width="56"
      height="56"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <g transform={ICON_OFFSETS[type]}>{ICONS[type]}</g>
    </svg>
  );
}
