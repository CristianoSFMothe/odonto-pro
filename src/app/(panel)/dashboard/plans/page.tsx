import { redirect } from "next/navigation";

import getSession from "@/lib/getSession";

const Plans = async () => {
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  return (
    <div>
      <h1>Page Plans</h1>
    </div>
  );
};

export default Plans;
