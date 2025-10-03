// Diagnostic utilities for performance measurement
// Usage: const s = t0(); ... diag("label", {ms: dt(s), ...extra});

export const t0 = () => performance.now();
export const dt = (s: number) => Number((performance.now() - s).toFixed(1));

export function diag(label: string, extra: Record<string, any> = {}) {
  console.info("[DIAG]", label, extra);
}
