import type { Prisma } from "@/generated/prisma/client";

export const SLOT_DURATION_MINUTES = 30;

export function getDayRange(date: Date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  return {
    start: new Date(year, month, day, 0, 0, 0, 0),
    end: new Date(year, month, day, 23, 59, 59, 999),
  };
}

export async function getBlockedSlots(
  db: Prisma.TransactionClient,
  { userId, times, date }: { userId: string; times: string[]; date: Date },
): Promise<string[]> {
  const { start, end } = getDayRange(date);

  const appointments = await db.appointment.findMany({
    where: {
      userId,
      appointmentDate: { gte: start, lte: end },
    },
    select: {
      time: true,
      service: { select: { duration: true } },
    },
  });

  const blocked = new Set<string>();

  for (const apt of appointments) {
    const requiredSlots = Math.ceil(
      apt.service.duration / SLOT_DURATION_MINUTES,
    );
    const startIndex = times.indexOf(apt.time);

    if (startIndex === -1) continue;

    for (let i = 0; i < requiredSlots; i++) {
      const slot = times[startIndex + i];
      if (slot) blocked.add(slot);
    }
  }

  return Array.from(blocked);
}
