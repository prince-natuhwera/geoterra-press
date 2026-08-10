export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="brandMarkGradient" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22d3ee" />
          <stop offset="0.55" stopColor="#0ea5e9" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="8" fill="url(#brandMarkGradient)" />
      <path
        d="M14 10.6c-1.5-1.15-3.5-1.75-5.35-1.75-.5 0-.9.4-.9.9v8.6c0 .5.4.88.9.85 1.85-.13 3.85.45 5.35 1.55V10.6z"
        fill="#fff"
      />
      <path
        d="M14 10.6c1.5-1.15 3.5-1.75 5.35-1.75.5 0 .9.4.9.9v8.6c0 .5-.4.88-.9.85-1.85-.13-3.85.45-5.35 1.55V10.6z"
        fill="#fff"
        fillOpacity="0.72"
      />
    </svg>
  );
}
