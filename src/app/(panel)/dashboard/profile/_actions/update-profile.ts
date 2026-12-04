"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { normalizeTimes } from "@/lib/time-slots";

const formSchema = z.object({
  name: z.string().min(1, { message: "O nome é obrigatório" }),
  address: z.string().optional(),
  phone: z.string().optional(),
  status: z.boolean(),
  timeZone: z.string().min(1, { message: "O fuso horário é obrigatório" }),
  times: z.array(z.string()),
});

type FormSchema = z.infer<typeof formSchema>;

export const updateProfile = async (formData: FormSchema) => {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      error: "Usuário não autenticado.",
    };
  }

  const schema = formSchema.safeParse(formData);

  if (!schema.success) {
    return {
      error: "Preencha todos os campos obrigatórios corretamente.",
    };
  }

  try {
    await prisma.user.update({
      where: { id: session?.user.id },
      data: {
        name: formData.name,
        address: formData.address,
        phone: formData.phone,
        status: formData.status,
        timeZone: formData.timeZone,
        times: normalizeTimes(formData.times),
      },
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
