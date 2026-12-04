import { SLOT_DURATION_MINUTES } from "./schedule-slots";

export const FIRST_SLOT = "06:00";
export const LAST_SLOT = "23:00";

const TIME_SLOT = /^([01]\d|2[0-3]):[0-5]\d$/;

const toMinutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export function generateTimeSlots(): string[] {
  const slots: string[] = [];

  for (
    let minutes = toMinutes(FIRST_SLOT);
    minutes <= toMinutes(LAST_SLOT);
    minutes += SLOT_DURATION_MINUTES
  ) {
    slots.push(toTime(minutes));
  }

  return slots;
}

export function normalizeTimes(times: string[] = []): string[] {
  const first = toMinutes(FIRST_SLOT);
  const last = toMinutes(LAST_SLOT);

  const normalized = times
    .map((time) => time.trim().replace(/h$/, ""))
    .filter((time) => TIME_SLOT.test(time))
    .filter((time) => {
      const minutes = toMinutes(time);
      return minutes >= first && minutes <= last;
    });

  return Array.from(new Set(normalized)).sort();
}
