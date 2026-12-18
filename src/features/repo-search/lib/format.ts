const compactNumber = new Intl.NumberFormat("es", { notation: "compact" });
const fullNumber = new Intl.NumberFormat("es");
const longDate = new Intl.DateTimeFormat("es", { dateStyle: "long" });
const relative = new Intl.RelativeTimeFormat("es", { numeric: "auto" });

export const formatCompact = (value: number) => compactNumber.format(value);
export const formatNumber = (value: number) => fullNumber.format(value);
export const formatDate = (iso: string) => longDate.format(new Date(iso));
export const yearOf = (iso: string) => new Date(iso).getFullYear();

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
];

/** "hace 3 días", "ayer", "hace 2 meses"… */
export function formatRelative(iso: string, now: Date = new Date()) {
  const seconds = (new Date(iso).getTime() - now.getTime()) / 1000;
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
  }
  return relative.format(0, "minute");
}
