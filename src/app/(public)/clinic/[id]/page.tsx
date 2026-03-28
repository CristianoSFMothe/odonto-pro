import React from "react";
import { getInfoSchedule } from "./_data-access/get-info-schedule";
import { redirect } from "next/navigation";
import ScheduleContent from "./_components/schedule-content";

const SchedulePage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const userId = (await params).id;
  const user = await getInfoSchedule({ userId });

  if (!user) {
    redirect("/");
  }

  return <ScheduleContent clinic={user} />;
};

export default SchedulePage;
