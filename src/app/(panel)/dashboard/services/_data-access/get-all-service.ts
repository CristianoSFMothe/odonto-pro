"use server";

import prisma from "@/lib/prisma";

export const getAllServices = async (userId: string) => {
  if (!userId) {
    return {
      error: "Falha ao buscar os serviços da clínica",
    };
  }

  try {
    const services = await prisma.service.findMany({
      where: {
        userId: userId,
        status: true,
      },
    });

    return {
      data: services,
    };
  } catch (error) {
    return {
      error: "Falha ao buscar os serviços da clínica",
    };
  }
};
