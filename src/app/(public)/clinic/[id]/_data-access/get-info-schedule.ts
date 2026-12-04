import type { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";

const clinicForScheduleSelect = {
  id: true,
  name: true,
  image: true,
  address: true,
  status: true,
  times: true,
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
