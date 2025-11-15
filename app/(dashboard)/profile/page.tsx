import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getUserProfile } from "@/app/actions/profile";
import { ProfileForm } from "@/components/profile-form";

export default async function ProfilePage() {
  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const { profile, error } = await getUserProfile();

  if (error || !profile) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
          <p className="text-muted-foreground">
            Manage your profile information and preferences
          </p>
        </div>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center space-y-4">
            <p className="text-muted-foreground">
              {error || "Failed to load profile"}
            </p>
            <p className="text-sm text-muted-foreground">
              Your profile will be created automatically. Please refresh the page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">
          Manage your profile information and preferences
        </p>
      </div>

      <ProfileForm
        profile={profile}
        user={{
          imageUrl: user.imageUrl,
          firstName: user.firstName,
          lastName: user.lastName,
          emailAddresses: user.emailAddresses.map((email) => ({
            emailAddress: email.emailAddress,
          })),
        }}
      />
    </div>
  );
}
