import getSession from "@/lib/getSession";
import { redirect } from "next/navigation";
import { getUserData } from "./_data-access/get-info-user";
import ProfileContent from "./_components/profile";

const Profile = async () => {
  const session = await getSession();

  if (!session || !session.user?.id) {
    redirect("/");
  }

  const user = await getUserData({ userId: session.user.id });

  // console.log("getUserData: ", user);

  if (!user) {
    redirect("/");
  }

  return <ProfileContent />;
};

export default Profile;
