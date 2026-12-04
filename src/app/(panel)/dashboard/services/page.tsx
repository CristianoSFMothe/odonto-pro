import { redirect } from "next/navigation";

import getSession from "@/lib/getSession";

import ServiceContent from "./_components/service-content";

const Services = async () => {
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  return <ServiceContent userId={session.user.id} />;
};

export default Services;
