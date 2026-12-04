export function danger(tMs: number): number {
  const progress = Math.min(1, Math.max(0, tMs / 195_000));
  const smooth = progress * progress * (3 - 2 * progress);
  return Math.round((8 + 92 * smooth) * 10) / 10;
}

export function dangerLabel(value: number): string {
  if (value >= 85) return "Critical";
  if (value >= 50) return "Serious";
  if (value >= 25) return "Elevated";
  return "Normal";
}
