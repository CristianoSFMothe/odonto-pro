"use server";

import { z } from "zod";

import { Prisma } from "@/generated/prisma/client";
import { getBlockedMinutes, getDayRange } from "@/lib/blocked-slots";
import prisma from "@/lib/prisma";
import {
  getDaySlots,
  getIntervalsForWeekday,
  isSlotSequenceAvailable,
  isValidTime,
  SLOT_DURATION_MINUTES,
  timeToMinutes,
} from "@/lib/schedule-slots";

const formSchema = z.object({
  name: z.string().min(1, "O nome é obrigatório"),
  email: z.email("O email é obrigatório"),
  phone: z.string().min(1, "O telefone é obrigatório"),
  date: z.date(),
  serviceId: z.string().min(1, "O serviço é obrigatório"),
  time: z.string().min(1, "O horário é obrigatório"),
  clinicId: z.string().min(1, "A clínica é obrigatória"),
});

type FormSchema = z.infer<typeof formSchema>;

/** Erro de regra de negócio: é exibido ao paciente e reverte a transação. */
class BookingError extends Error {}

export async function createNewAppointment(formData: FormSchema) {
  const schema = formSchema.safeParse(formData);

  if (!schema.success) {
    return {
      error: schema.error.issues[0].message,
    };
  }

  const { clinicId, serviceId, time, date, name, email, phone } = schema.data;

  try {
    // Serializable: duas gravações concorrentes no mesmo horário não passam juntas pela checagem.
    const newAppointment = await prisma.$transaction(
      async (tx) => {
        const clinic = await tx.user.findUnique({
          where: { id: clinicId },
          select: {
            status: true,
            openingHours: {
              select: { weekday: true, startTime: true, endTime: true },
            },
          },
        });

        if (!clinic || !clinic.status) {
          throw new BookingError(
            "A clínica não está disponível para agendamentos.",
          );
        }

        const service = await tx.service.findFirst({
          where: { id: serviceId, userId: clinicId, status: true },
          select: { duration: true },
        });

        if (!service) {
          throw new BookingError("O serviço selecionado não está disponível.");
        }

        // Slots do dia da semana escolhido. Dia sem intervalos = clínica fechada nesse dia.
        const daySlots = getDaySlots(
          getIntervalsForWeekday(clinic.openingHours, date.getDay()),
        );
        const startMinutes = isValidTime(time) ? timeToMinutes(time) : -1;

        if (!daySlots.includes(startMinutes)) {
          throw new BookingError("O horário selecionado é inválido.");
        }

        const requiredSlots = Math.ceil(
          service.duration / SLOT_DURATION_MINUTES,
        );

        const blockedMinutes = await getBlockedMinutes(tx, {
          userId: clinicId,
          date,
        });

        const isAvailable = isSlotSequenceAvailable(
          startMinutes,
          requiredSlots,
          new Set(daySlots),
          new Set(blockedMinutes),
        );

        if (!isAvailable) {
          throw new BookingError("Este horário já não está disponível.");
        }

        return tx.appointment.create({
          data: {
            name,
            email,
            phone,
            time,
            appointmentDate: getDayRange(date).start,
            serviceId,
            userId: clinicId,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    return {
      data: newAppointment,
    };
  } catch (err) {
    if (err instanceof BookingError) {
      return { error: err.message };
    }

    console.error(err);
    return {
      error: "Erro ao cadastrar agendamento",
    };
  }
}
