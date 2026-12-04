import type { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";

// Apenas o que a página pública usa. Não expõe email, contactEmail, CNPJ nem stripe_customer_id.
const clinicForScheduleSelect = {
  id: true,
  name: true,
  image: true,
  status: true,
  address: true,
  number: true,
  neighborhood: true,
  city: true,
  state: true,
  brandColor: true,
  openingHours: {
    select: { weekday: true, startTime: true, endTime: true },
    orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
  },
  services: {
    where: { status: true },
    select: { id: true, name: true, duration: true },
  },
} satisfies Prisma.UserSelect;

export type ClinicForSchedule = Prisma.UserGetPayload<{
  select: typeof clinicForScheduleSelect;
}>;

export async function getInfoSchedule({
  userId,
}: {
  userId: string;
}): Promise<ClinicForSchedule | null> {
  try {
    if (!userId) {
      return null;
    }

    return await prisma.user.findUnique({
      where: { id: userId },
      select: clinicForScheduleSelect,
    });
  } catch (err) {
    console.error(err);
    return null;
  }
}
