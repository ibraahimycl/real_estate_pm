import { useId } from "react";

/**
 * Wemax Emlak özgün geometrik marka amblemi.
 * Modern çatı şevronu (mercan vurgulu) + mimari "W" monogramı.
 */
export function EmlakIsareti({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const bgId = `wm-bg-${id}`;
  const accentId = `wm-acc-${id}`;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1C84FF" />
          <stop offset="55%" stopColor="#005CE6" />
          <stop offset="100%" stopColor="#003DA8" />
        </linearGradient>
        <linearGradient id={accentId} x1="14" y1="8" x2="26" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF6B86" />
          <stop offset="100%" stopColor="#FF385C" />
        </linearGradient>
      </defs>

      {/* Yumuşak squircle zemin + ince iç parlaklık */}
      <rect width="40" height="40" rx="11" fill={`url(#${bgId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10.25"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />

      {/* Üst mercan çatı şevronu (konum & yuva tacı) */}
      <path
        d="M14.2 14.4L20 9.1L25.8 14.4"
        stroke={`url(#${accentId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Beyaz geometrik mimari "W" + çatı silüeti */}
      <path
        d="M8.4 16.4L13.1 29.4L20 19.2L26.9 29.4L31.6 16.4"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
