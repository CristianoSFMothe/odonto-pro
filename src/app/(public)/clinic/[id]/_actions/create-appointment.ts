"use server";

import { z } from "zod";

import { Prisma } from "@/generated/prisma/client";
import {
  getBlockedSlots,
  getDayRange,
  SLOT_DURATION_MINUTES,
} from "@/lib/blocked-slots";
import prisma from "@/lib/prisma";

import { isSlotSequenceAvailable } from "../_components/schedule-utils";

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
    const newAppointment = await prisma.$transaction(
      async (tx) => {
        const clinic = await tx.user.findUnique({
          where: { id: clinicId },
          select: { status: true, times: true },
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

        if (!clinic.times.includes(time)) {
          throw new BookingError("O horário selecionado é inválido.");
        }

        const requiredSlots = Math.ceil(
          service.duration / SLOT_DURATION_MINUTES,
        );

        const blockedSlots = await getBlockedSlots(tx, {
          userId: clinicId,
          times: clinic.times,
          date,
        });

        const isAvailable = isSlotSequenceAvailable(
          time,
          requiredSlots,
          clinic.times,
          blockedSlots,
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
