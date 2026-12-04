import type { Prisma } from "@/generated/prisma/client";

import { getOccupiedMinutes } from "./schedule-slots";

export function getDayRange(date: Date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  return {
    start: new Date(year, month, day, 0, 0, 0, 0),
    end: new Date(year, month, day, 23, 59, 59, 999),
  };
}

/**
 * Minutos já ocupados por agendamentos da clínica no dia (fuso local do servidor).
 * Cada agendamento ocupa os slots a partir do seu horário, pela duração do serviço.
 */
export async function getBlockedMinutes(
  db: Prisma.TransactionClient,
  { userId, date }: { userId: string; date: Date },
): Promise<number[]> {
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

  return appointments.flatMap((apt) =>
    getOccupiedMinutes(apt.time, apt.service.duration),
  );
}
