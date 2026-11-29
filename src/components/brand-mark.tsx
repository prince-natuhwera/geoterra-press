// The GeoTerra Press mark: three contour rings around an off-centre summit,
// drawn as a single-colour stamp so it works on paper and on the dark footer.
export function BrandMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect x="1" y="1" width="30" height="30" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M6.5 22.5c1.2-6.8 5.2-12.6 10.4-12.6 4.6 0 8.6 4.3 8.6 9.4 0 2.2-.5 3.2-.9 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M11 23c.8-4.4 3.3-8 6.4-8 2.7 0 4.8 2.5 4.8 5.6 0 1.1-.2 1.8-.4 2.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M15.4 23c.4-2 1.3-3.4 2.5-3.4 1.1 0 1.8 1 1.8 2.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
