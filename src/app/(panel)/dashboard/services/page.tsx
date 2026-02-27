import { redirect } from "next/navigation";
import ServiceContent from "./_components/service-content";
import getSession from "@/lib/getSession";

const Services = async () => {
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  return <ServiceContent userId={session.user?.id!} />;
};

export default Services;
