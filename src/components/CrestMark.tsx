import type { NoteKind } from '../config/brandConfig';

interface CrestMarkProps {
  className?: string;
}

/**
 * Minimalist geometric haute parfumerie emblem for NAJDEER.
 * Fine chamfered diamond surrounding an elongated essence drop.
 */
export function CrestMark({ className = 'w-11 h-11' }: CrestMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="najdeerGoldLine" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4E0A2" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9C7A2B" />
        </linearGradient>
      </defs>
      {/* Outer faceted diamond */}
      <path
        d="M32 6L54 32L32 58L10 32L32 6Z"
        stroke="url(#najdeerGoldLine)"
        strokeWidth="1"
        strokeOpacity="0.72"
      />
      {/* Inner rotated hairline */}
      <path
        d="M32 13L47 32L32 51L17 32L32 13Z"
        stroke="url(#najdeerGoldLine)"
        strokeWidth="0.7"
        strokeOpacity="0.38"
      />
      {/* Delicate essence droplet */}
      <path
        d="M32 21C32 21 38.5 29.2 38.5 34.4C38.5 38.1 35.6 41 32 41C28.4 41 25.5 38.1 25.5 34.4C25.5 29.2 32 21 32 21Z"
        stroke="url(#najdeerGoldLine)"
        strokeWidth="1.15"
        fill="rgba(212, 175, 55, 0.14)"
      />
      {/* Tiny light glint */}
      <circle cx="30" cy="34" r="1.2" fill="#F8E7B4" fillOpacity="0.85" />
    </svg>
  );
}

/**
 * Miniature custom vector symbols matching the canvas botanical notes.
 */
export function NoteMiniIcon({ kind }: { kind: NoteKind }) {
  if (kind === 'oud') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M5 13C5.5 8 10 5.5 15 6.5C19 7.5 20.5 11 18.5 14.5C16.5 18 9 19 6 16C5 15 4.8 14 5 13Z"
          fill="#3E2716"
          stroke="#DFBE68"
          strokeWidth="1.2"
        />
        <path d="M8 12.5C10.5 10.5 13 9.5 16.5 10.5" stroke="#F4D476" strokeWidth="1" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'saffron') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
        <path d="M12 18V12" stroke="#E8C568" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M12 14C10 11 8 8 7.5 6" stroke="#DC4C48" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M12 14C12 10 12 7 12 4.5" stroke="#D23C3C" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M12 14C14 11 16 8 16.5 6.5" stroke="#DC4C48" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="7.5" cy="6" r="1.2" fill="#F6D782" />
        <circle cx="12" cy="4.5" r="1.2" fill="#F6D782" />
        <circle cx="16.5" cy="6.5" r="1.2" fill="#F6D782" />
      </svg>
    );
  }
  if (kind === 'rose') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="6.5" fill="rgba(220, 152, 156, 0.34)" stroke="#E6B6B8" strokeWidth="1.1" />
        <path
          d="M12 8C14.2 8 15.8 9.6 15.8 11.7C15.8 14 13.9 15.5 11.8 15.5C10.1 15.5 8.8 14.3 8.8 12.6C8.8 11.2 9.9 10.2 11.2 10.2C12.3 10.2 13.1 11 13.1 12"
          stroke="#F6DCBE"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
      <path d="M5 13C7.5 8 12.5 8 15 11C16.5 12.8 18.2 12 19 11" stroke="#AEB3BC" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M6.5 16.5C9.5 14 12.5 17 16 15.5" stroke="#8E939B" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
