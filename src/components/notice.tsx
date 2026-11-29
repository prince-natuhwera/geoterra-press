/** A short message box in the press palette: ok, error, or a neutral note. */
export function Notice({
  tone = "info",
  children,
  className = "",
}: {
  tone?: "ok" | "error" | "warn" | "info";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`notice notice-${tone} ${className}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}
