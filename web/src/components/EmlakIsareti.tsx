/** Kapı ve pencereyi aynı çizgi kalınlığıyla gösteren emlak işareti. */
export function EmlakIsareti({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 20V8l8-4 8 4v12H4Zm5 0v-6h4v6m2-10h2m-8 0h2" />
    </svg>
  );
}
