/**
 * Call hours in Ghana time (GMT, no daylight saving, so UTC = Ghana wall time).
 * The booking calendar in public/js/home.js and services.js uses the same hours; change both together.
 */
export const SLOT_MINUTES = 15;
export const LIMIT_DAYS = 45;
export const MIN_NOTICE_MS = 60 * 60 * 1000;

// weekday (0 = Sunday) -> [startHour, endHour) windows
export const HOURS: Record<number, [number, number][]> = {
  1: [[9, 10], [15, 16], [18, 19]],
  2: [[9, 10], [15, 16], [18, 19]],
  3: [[9, 10], [15, 16], [18, 19]],
  4: [[9, 10], [15, 16], [18, 19]],
  5: [[9, 10], [15, 16], [18, 19]],
  6: [[11, 18]],
};

/** Every open slot start on a given day (UTC midnight). */
export function slotsForDay(dayUtc: Date): Date[] {
  const out: Date[] = [];
  for (const [a, b] of HOURS[dayUtc.getUTCDay()] || []) {
    for (let m = a * 60; m < b * 60; m += SLOT_MINUTES) out.push(new Date(dayUtc.getTime() + m * 60_000));
  }
  return out;
}

/** True only for a real slot: right weekday and hour, on a 15-minute mark, at least an hour ahead, within 45 days. */
export function isBookableSlot(start: Date, now = new Date()): boolean {
  const t = start.getTime();
  if (Number.isNaN(t)) return false;
  if (start.getUTCSeconds() !== 0 || start.getUTCMilliseconds() !== 0) return false;
  if (t < now.getTime() + MIN_NOTICE_MS) return false;
  if (t > now.getTime() + (LIMIT_DAYS + 1) * 86_400_000) return false;
  const day = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  return slotsForDay(day).some((s) => s.getTime() === t);
}

/** Firestore-safe id for a slot, e.g. 2026-12-03T09:15 */
export const slotId = (d: Date) => d.toISOString().slice(0, 16);
