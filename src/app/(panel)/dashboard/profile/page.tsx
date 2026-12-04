import { redirect } from "next/navigation";

import getSession from "@/lib/getSession";

import ProfileContent from "./_components/profile";
import { getUserData } from "./_data-access/get-info-user";

const Profile = async () => {
  const session = await getSession();

  if (!session || !session.user?.id) {
    redirect("/");
  }

  const user = await getUserData({ userId: session.user.id });

  if (!user) {
    redirect("/");
  }

  return <ProfileContent user={user} />;
};

export default Profile;
