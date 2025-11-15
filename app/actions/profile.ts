"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { UserProfileRow } from "@/types";

// Helper function to get or create user in Supabase
async function getOrCreateUser(userId: string) {
  const supabase = createServerSupabaseClient();

  // Try to get user from Supabase
  let { data: userData, error: userError } = await supabase
    .from("users")
    .select("id")
    .eq("clerk_user_id", userId)
    .single();

  // If user doesn't exist, create them
  if (userError || !userData) {
    console.log("User not found in Supabase, creating...");

    // Get user data from Clerk
    const clerkUser = await currentUser();

    if (!clerkUser) {
      throw new Error("User not found in Clerk");
    }

    // Insert user into Supabase
    const { data: newUser, error: insertError } = await supabase
      .from("users")
      .insert({
        clerk_user_id: userId,
        email: clerkUser.emailAddresses[0].emailAddress,
        first_name: clerkUser.firstName || null,
        last_name: clerkUser.lastName || null,
        image_url: clerkUser.imageUrl || null,
      })
      .select("id")
      .single();

    if (insertError || !newUser) {
      console.error("Error creating user in Supabase:", insertError);
      throw new Error("Failed to create user in Supabase");
    }

    userData = newUser;
    console.log("User created successfully in Supabase");
  }

  return userData;
}

export async function getUserProfile(): Promise<{
  profile: UserProfileRow | null;
  error: string | null;
}> {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { profile: null, error: "Unauthorized" };
    }

    const supabase = createServerSupabaseClient();

    // Get or create user in Supabase
    const userData = await getOrCreateUser(userId);

    // Get profile
    const { data: profileData, error: profileError } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("user_id", userData.id)
      .single();

    if (profileError) {
      console.error("Error fetching profile:", profileError);
      return { profile: null, error: "Profile not found" };
    }

    return { profile: profileData, error: null };
  } catch (error) {
    console.error("Error in getUserProfile:", error);
    return { profile: null, error: "An error occurred" };
  }
}

export async function updateUserBio(bio: string): Promise<{
  success: boolean;
  error: string | null;
}> {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { success: false, error: "Unauthorized" };
    }

    const supabase = createServerSupabaseClient();

    // Get or create user in Supabase
    const userData = await getOrCreateUser(userId);

    // Update profile bio
    const { error } = await supabase
      .from("user_profiles")
      .update({ bio })
      .eq("user_id", userData.id);

    if (error) {
      console.error("Error updating bio:", error);
      return { success: false, error: "Failed to update bio" };
    }

    revalidatePath("/profile");
    return { success: true, error: null };
  } catch (error) {
    console.error("Error in updateUserBio:", error);
    return { success: false, error: "An error occurred" };
  }
}

export async function updateUserAvatar(avatarUrl: string): Promise<{
  success: boolean;
  error: string | null;
}> {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { success: false, error: "Unauthorized" };
    }

    const supabase = createServerSupabaseClient();

    // Get or create user in Supabase
    const userData = await getOrCreateUser(userId);

    // Update profile avatar URL
    const { error } = await supabase
      .from("user_profiles")
      .update({ avatar_url: avatarUrl })
      .eq("user_id", userData.id);

    if (error) {
      console.error("Error updating avatar:", error);
      return { success: false, error: "Failed to update avatar" };
    }

    revalidatePath("/profile");
    return { success: true, error: null };
  } catch (error) {
    console.error("Error in updateUserAvatar:", error);
    return { success: false, error: "An error occurred" };
  }
}

export async function deleteUserAvatar(avatarUrl: string): Promise<{
  success: boolean;
  error: string | null;
}> {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { success: false, error: "Unauthorized" };
    }

    const supabase = createServerSupabaseClient();

    // Extract file path from URL
    const urlParts = avatarUrl.split("/avatars/");
    if (urlParts.length < 2) {
      return { success: false, error: "Invalid avatar URL" };
    }

    const filePath = urlParts[1];

    // Delete file from Supabase Storage
    const { error: storageError } = await supabase.storage
      .from("avatars")
      .remove([filePath]);

    if (storageError) {
      console.error("Error deleting avatar from storage:", storageError);
      return { success: false, error: "Failed to delete avatar file" };
    }

    // Get or create user in Supabase
    const userData = await getOrCreateUser(userId);

    // Update profile to remove avatar URL
    const { error } = await supabase
      .from("user_profiles")
      .update({ avatar_url: null })
      .eq("user_id", userData.id);

    if (error) {
      console.error("Error updating profile:", error);
      return { success: false, error: "Failed to update profile" };
    }

    revalidatePath("/profile");
    return { success: true, error: null };
  } catch (error) {
    console.error("Error in deleteUserAvatar:", error);
    return { success: false, error: "An error occurred" };
  }
}
