const STEPS = ["Cart", "Account", "Pay", "Download"];

/** Where the buyer is in cart → account → pay → download. */
export function BuySteps({ current }: { current: 0 | 1 | 2 | 3 }) {
  return (
    <ol className="steps" aria-label="Buying steps">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === current ? "step" : undefined} data-done={i < current || undefined}>
          <span>{i < current ? "✓" : i + 1}</span>
          {s}
        </li>
      ))}
    </ol>
  );
}
