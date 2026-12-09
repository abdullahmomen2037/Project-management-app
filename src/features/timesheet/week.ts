export type WeekDay = { iso: string; label: string; short: string };

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function startOfWeek(base: Date): Date {
  const date = new Date(base);
  date.setHours(0, 0, 0, 0);
  const day = date.getDay();
  const diff = (day + 6) % 7;
  date.setDate(date.getDate() - diff);
  return date;
}

export function weekStartIso(offsetWeeks: number, from = new Date()): Date {
  const start = startOfWeek(from);
  start.setDate(start.getDate() + offsetWeeks * 7);
  return start;
}

export function weekDays(offsetWeeks: number, from = new Date()): WeekDay[] {
  const start = weekStartIso(offsetWeeks, from);
  return DAY_NAMES.map((name, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return {
      iso: day.toISOString().slice(0, 10),
      label: name,
      short: day.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }).replace(" ", " ")
    };
  });
}

export function weekRangeLabel(offsetWeeks: number, from = new Date()): string {
  const days = weekDays(offsetWeeks, from);
  const first = days[0];
  const last = days[6];
  if (!first || !last) return "";
  const a = new Date(`${first.iso}T00:00:00.000Z`);
  const b = new Date(`${last.iso}T00:00:00.000Z`);
  const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  return `${fmt(a)} to ${fmt(b)}`;
}

export function isFutureWeek(offsetWeeks: number): boolean {
  return offsetWeeks > 0;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
