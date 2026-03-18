import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getProfile } from "@/app/actions/profileActions";
import { Separator } from "@/components/ui/separator";
import ProfileForm from "./ProfileForm";

export default async function SettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");

  const profile = await getProfile(session.user.id);

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <div>
        <h1 className="text-2xl font-bold">Profile Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your personal information and contact details.
        </p>
      </div>

      <Separator />

      <ProfileForm
        name={profile?.name || session.user.name || ""}
        email={session.user.email ?? ""}
        phone={profile?.phone ?? ""}
        city={profile?.city ?? ""}
        state={profile?.state ?? ""}
        nextOfKin={profile?.nextOfKin ?? ""}
        qualification={profile?.qualification ?? ""}
        avatarUrl={profile?.avatar?.url ?? ""}
      />
    </div>
  );
}
