// Regras de horários da agenda. Sem dependências de servidor: usadas no cliente e na action.
// Todos os horários internos são minutos desde 00:00 do dia.

export const SLOT_DURATION_MINUTES = 30;

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface TimeInterval {
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
}

export interface WeeklyOpeningHour extends TimeInterval {
  weekday: number; // 0 = domingo ... 6 = sábado
}

export interface SlotOption {
  minutes: number;
  time: string;
  enabled: boolean;
}

export function isValidTime(value: string): boolean {
  return TIME_PATTERN.test(value);
}

export function timeToMinutes(time: string): number {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function minutesToTime(minutes: number): string {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;

  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** Intervalos de atendimento de um dia da semana, em ordem. */
export function getIntervalsForWeekday(
  openingHours: WeeklyOpeningHour[],
  weekday: number,
): TimeInterval[] {
  return openingHours
    .filter((hour) => hour.weekday === weekday)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
}

/**
 * Slots iniciais (em minutos) do dia. Um slot só entra se o atendimento de 30 min
 * couber inteiro dentro do intervalo. Dia sem intervalos não tem slots.
 */
export function getDaySlots(intervals: TimeInterval[]): number[] {
  const slots = new Set<number>();

  for (const interval of intervals) {
    const end = timeToMinutes(interval.endTime);

    for (
      let minutes = timeToMinutes(interval.startTime);
      minutes + SLOT_DURATION_MINUTES <= end;
      minutes += SLOT_DURATION_MINUTES
    ) {
      slots.add(minutes);
    }
  }

  return Array.from(slots).sort((a, b) => a - b);
}

/** Minutos ocupados por um agendamento: o slot inicial e os seguintes pela duração do serviço. */
export function getOccupiedMinutes(
  startTime: string,
  durationMinutes: number,
): number[] {
  const start = timeToMinutes(startTime);
  const count = Math.ceil(durationMinutes / SLOT_DURATION_MINUTES);

  return Array.from(
    { length: count },
    (_, index) => start + index * SLOT_DURATION_MINUTES,
  );
}

/**
 * Verdadeiro se `requiredSlots` slots consecutivos, a partir de `start`, existem no dia
 * e estão livres. Um intervalo de almoço (sem slots entre eles) quebra a sequência.
 */
export function isSlotSequenceAvailable(
  start: number,
  requiredSlots: number,
  daySlots: ReadonlySet<number>,
  blocked: ReadonlySet<number>,
): boolean {
  if (!daySlots.has(start)) {
    return false;
  }

  for (let index = 0; index < requiredSlots; index++) {
    const minutes = start + index * SLOT_DURATION_MINUTES;

    if (!daySlots.has(minutes) || blocked.has(minutes)) {
      return false;
    }
  }

  return true;
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Slot já começou (ou está começando agora) no dia de `now`. */
export function isSlotInThePast(slotMinutes: number, now: Date): boolean {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return slotMinutes <= nowMinutes;
}

/** Todos os slots do dia com o estado de habilitado para o serviço escolhido. */
export function buildSlotOptions({
  daySlots,
  blocked,
  requiredSlots,
  selectedDate,
  now,
}: {
  daySlots: number[];
  blocked: ReadonlySet<number>;
  requiredSlots: number;
  selectedDate: Date;
  now: Date;
}): SlotOption[] {
  const slotSet = new Set(daySlots);
  const isToday = isSameLocalDay(selectedDate, now);

  return daySlots.map((minutes) => {
    const past = isToday && isSlotInThePast(minutes, now);
    const available = isSlotSequenceAvailable(
      minutes,
      requiredSlots,
      slotSet,
      blocked,
    );

    return {
      minutes,
      time: minutesToTime(minutes),
      enabled: available && !past,
    };
  });
}
