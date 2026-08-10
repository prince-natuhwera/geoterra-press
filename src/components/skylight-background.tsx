export function SkylightBackground() {
  return (
    <div className="skylight-bg" aria-hidden="true">
      <div
        className="skylight-orb"
        style={{
          width: 420,
          height: 420,
          top: "-10%",
          left: "-8%",
          background: "radial-gradient(circle, rgba(14,165,233,0.55), transparent 70%)",
          filter: "blur(230px)",
          animationDelay: "0s",
        }}
      />
      <div
        className="skylight-orb"
        style={{
          width: 380,
          height: 380,
          top: "10%",
          right: "-6%",
          background: "radial-gradient(circle, rgba(139,92,246,0.5), transparent 70%)",
          filter: "blur(210px)",
          animationDelay: "-6s",
        }}
      />
      <div
        className="skylight-orb"
        style={{
          width: 460,
          height: 460,
          bottom: "-14%",
          left: "20%",
          background: "radial-gradient(circle, rgba(59,130,246,0.42), transparent 70%)",
          filter: "blur(250px)",
          animationDelay: "-12s",
        }}
      />
      <div
        className="skylight-orb"
        style={{
          width: 320,
          height: 320,
          bottom: "6%",
          right: "12%",
          background: "radial-gradient(circle, rgba(236,72,153,0.4), transparent 70%)",
          filter: "blur(200px)",
          animationDelay: "-3s",
        }}
      />
    </div>
  );
}
