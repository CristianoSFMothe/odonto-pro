import type { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";

interface GetUserDataProps {
  userId: string;
}

// Apenas o que o perfil usa. O e-mail de login (email) não entra aqui.
const profileUserSelect = {
  id: true,
  name: true,
  image: true,
  status: true,
  timeZone: true,
  legalName: true,
  cnpj: true,
  responsibleCro: true,
  contactEmail: true,
  phone: true,
  cep: true,
  address: true,
  number: true,
  complement: true,
  neighborhood: true,
  city: true,
  state: true,
  brandColor: true,
  openingHours: {
    select: { weekday: true, startTime: true, endTime: true },
    orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
  },
} satisfies Prisma.UserSelect;

export type ProfileUser = Prisma.UserGetPayload<{
  select: typeof profileUserSelect;
}>;

export const getUserData = async ({
  userId,
}: GetUserDataProps): Promise<ProfileUser | null> => {
  try {
    if (!userId) return null;

    return await prisma.user.findUnique({
      where: { id: userId },
      select: profileUserSelect,
    });
  } catch (err) {
    console.error(err);
    return null;
  }
};
