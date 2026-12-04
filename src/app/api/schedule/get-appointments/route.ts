import { NextRequest, NextResponse } from "next/server";

import { getBlockedSlots } from "@/lib/blocked-slots";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const userId = searchParams.get("userId");
  const dateParam = searchParams.get("date");

  if (!userId || userId === "null" || !dateParam || dateParam === "null") {
    return NextResponse.json(
      {
        error: "Nenhum agendamento encontrado",
      },
      {
        status: 400,
      },
    );
  }

  try {
    const [year, month, day] = dateParam.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    const user = await prisma.user.findFirst({
      where: {
        id: userId,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          error: "Nenhum agendamento encontrado",
        },
        {
          status: 400,
        },
      );
    }

    const blockedTimes = await getBlockedSlots(prisma, {
      userId,
      times: user.times,
      date,
    });

    return NextResponse.json(blockedTimes);
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      {
        error: "Nenhum agendamento encontrado",
      },
      {
        status: 400,
      },
    );
  }
}
