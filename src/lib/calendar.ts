// Days of the year as "MM-DD". No React in here, so it can be tested on its own.

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const daysIn = (month: number) => [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];

const two = (n: number) => String(n).padStart(2, '0');
export const keyFor = (month: number, day: number) => `${two(month)}-${two(day)}`;

export function isDate(key: unknown): key is string {
  if (typeof key !== 'string' || !/^\d\d-\d\d$/.test(key)) return false;
  const [month, day] = key.split('-').map(Number);
  return month >= 1 && month <= 12 && day >= 1 && day <= daysIn(month);
}

export function dateName(key: string): string {
  const [month, day] = key.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

/** Whole days until the date next comes round. Outside leap years, 29 February counts as 1 March. */
export function daysUntil(key: string, from: Date): number {
  const [month, day] = key.split('-').map(Number);
  const today = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const thisYear = Date.UTC(from.getFullYear(), month - 1, day);
  const next = thisYear >= today ? thisYear : Date.UTC(from.getFullYear() + 1, month - 1, day);
  return Math.round((next - today) / 86_400_000);
}

export const untilText = (days: number) => (days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`);
