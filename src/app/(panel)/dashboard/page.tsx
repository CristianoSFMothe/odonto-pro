import { redirect } from "next/navigation";

import getSession from "@/lib/getSession";

const PageDashboard = async () => {
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  return (
    <div>
      <h1>Page Dashboard</h1>

      <div className="mb-10 h-[600px] w-full bg-gray-200"></div>
    </div>
  );
};

export default PageDashboard;
