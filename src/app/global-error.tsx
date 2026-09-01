"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
          textAlign: "center",
          fontFamily: "system-ui, sans-serif",
          color: "#0f172a",
        }}
      >
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Something went wrong</h1>
        <p style={{ marginTop: "0.5rem", fontSize: "0.875rem", color: "#64748b", maxWidth: "24rem" }}>
          We hit an unexpected error loading GeoTerra Press. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            marginTop: "1.5rem",
            height: "2.75rem",
            padding: "0 1.5rem",
            borderRadius: "9999px",
            border: "none",
            background: "#0ea5e9",
            color: "#fff",
            fontSize: "0.875rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
