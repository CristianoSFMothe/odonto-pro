import type { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";

interface GetUserDataProps {
  userId: string;
}

const profileUserSelect = {
  id: true,
  name: true,
  image: true,
  address: true,
  phone: true,
  status: true,
  timeZone: true,
  times: true,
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
