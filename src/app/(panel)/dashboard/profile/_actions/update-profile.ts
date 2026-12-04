"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import {
  type ClinicProfileFormValues,
  clinicProfileSchema,
} from "@/lib/clinic-profile-schema";
import prisma from "@/lib/prisma";

const orNull = (value: string) => (value === "" ? null : value);

export const updateProfile = async (formData: ClinicProfileFormValues) => {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      error: "Usuário não autenticado.",
    };
  }

  const schema = clinicProfileSchema.safeParse(formData);

  if (!schema.success) {
    return {
      error:
        schema.error.issues[0]?.message ?? "Preencha os campos corretamente.",
    };
  }

  const data = schema.data;
  const userId = session.user.id;

  // Um registro por intervalo, só para os dias abertos.
  const openingHours = data.schedule.flatMap((day) =>
    day.enabled
      ? day.intervals.map((interval) => ({
          weekday: day.weekday,
          startTime: interval.startTime,
          endTime: interval.endTime,
        }))
      : [],
  );

  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          name: data.name,
          legalName: orNull(data.legalName),
          cnpj: orNull(data.cnpj),
          responsibleCro: orNull(data.responsibleCro),
          contactEmail: orNull(data.contactEmail),
          phone: orNull(data.phone),
          cep: orNull(data.cep),
          address: orNull(data.address),
          number: orNull(data.number),
          complement: orNull(data.complement),
          neighborhood: orNull(data.neighborhood),
          city: orNull(data.city),
          state: orNull(data.state),
          status: data.status,
          timeZone: data.timeZone,
          brandColor: data.brandColor,
        },
      });

      await tx.openingHour.deleteMany({ where: { userId } });

      if (openingHours.length > 0) {
        await tx.openingHour.createMany({
          data: openingHours.map((hour) => ({ ...hour, userId })),
        });
      }
    });

    revalidatePath("/dashboard/profile");

    return {
      data: "Perfil atualizado com sucesso!",
    };
  } catch (error) {
    console.error("Erro ao atualizar clinica:", error);
    return {
      error:
        "Ocorreu um erro ao atualizar a clinica. Tente novamente mais tarde.",
    };
  }
};
