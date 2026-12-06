export const TIME_ZONE_COOKIE = "tz";

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Today's `yyyy-MM-dd` calendar day in the local time zone. This module is
 * loaded on every page (time zone cookie, navigation bar), so it formats the
 * date itself instead of pulling in `date-fns`.
 */
export function localToday(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function todayInTimeZone(timeZone: string | undefined): string {
  if (!timeZone || !isValidTimeZone(timeZone)) return localToday();

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value;

  return `${part("year")}-${part("month")}-${part("day")}`;
}
