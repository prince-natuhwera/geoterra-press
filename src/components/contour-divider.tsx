export function ContourDivider({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 40"
      preserveAspectRatio="none"
      className={`contour-line h-10 w-full ${className}`}
      aria-hidden="true"
    >
      <path
        d="M0 20 C 40 6, 80 34, 120 20 S 200 6, 240 20 S 320 34, 360 20 S 400 12, 400 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M0 28 C 40 16, 80 40, 120 28 S 200 16, 240 28 S 320 40, 360 28 S 400 22, 400 28"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.5"
      />
    </svg>
  );
}

export function ContourWatermark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 300"
      preserveAspectRatio="none"
      className={`contour-line-soft pointer-events-none absolute ${className}`}
      aria-hidden="true"
    >
      {[40, 80, 120, 160, 200, 240].map((y, i) => (
        <path
          key={y}
          d={`M0 ${y} C 100 ${y - 30 - i * 4}, 200 ${y + 30 + i * 4}, 300 ${y} S 500 ${y - 30 - i * 4}, 600 ${y}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        />
      ))}
    </svg>
  );
}
