import { NextRequest, NextResponse } from "next/server";

import { getBlockedMinutes } from "@/lib/blocked-slots";
import prisma from "@/lib/prisma";
import { minutesToTime } from "@/lib/schedule-slots";

const NOT_FOUND_RESPONSE = {
  error: "Nenhum agendamento encontrado",
};

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const userId = searchParams.get("userId");
  const dateParam = searchParams.get("date");

  if (!userId || userId === "null" || !dateParam || dateParam === "null") {
    return NextResponse.json(NOT_FOUND_RESPONSE, { status: 400 });
  }

  try {
    const [year, month, day] = dateParam.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(NOT_FOUND_RESPONSE, { status: 400 });
    }

    const blockedMinutes = await getBlockedMinutes(prisma, { userId, date });
    const blockedTimes = Array.from(new Set(blockedMinutes))
      .sort((a, b) => a - b)
      .map(minutesToTime);

    return NextResponse.json(blockedTimes);
  } catch (err) {
    console.error(err);
    return NextResponse.json(NOT_FOUND_RESPONSE, { status: 400 });
  }
}
