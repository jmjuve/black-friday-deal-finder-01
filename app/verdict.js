// The "is it really a deal" signal. The verdict is computed from the two
// prices alone, so the discount on the card always matches the prices —
// and the evidence note on each deal (in deals.js) says what backs it.

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return d.was - d.price;
}

// Four rungs: a deep cut is a real deal, a small cut is routine.
export function verdict(d) {
  const p = percentOff(d);
  if (p >= 40) return { key: "real", label: "REAL DEAL", hint: "Deep cut — 40%+ off the usual price" };
  if (p >= 25) return { key: "strong", label: "STRONG", hint: "Well below the usual price" };
  if (p >= 15) return { key: "good", label: "GOOD", hint: "A genuine saving" };
  return { key: "routine", label: "ROUTINE", hint: "A small cut — check before you buy" };
}

export function usd(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
}

export function checkedLabel(iso) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });
}
