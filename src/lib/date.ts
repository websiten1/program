const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateString(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const d = dateStringToUTCDate(value);
  return !Number.isNaN(d.getTime());
}

/** Parses a "YYYY-MM-DD" string as a UTC calendar date (no timezone drift). */
export function dateStringToUTCDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function formatDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function todayDateString(): string {
  return formatDateString(new Date());
}

export function addDaysToDateString(value: string, days: number): string {
  const d = dateStringToUTCDate(value);
  d.setUTCDate(d.getUTCDate() + days);
  return formatDateString(d);
}

/** 0 = Sunday .. 6 = Saturday, matching Prisma's DayTemplate.weekdays convention. */
export function weekdayOf(value: string): number {
  return dateStringToUTCDate(value).getUTCDay();
}
