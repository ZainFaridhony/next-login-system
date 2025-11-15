import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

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

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be less than 5MB" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "File must be an image" },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();

    // Get or create user in Supabase
    const userData = await getOrCreateUser(userId);

    // Get current avatar URL to delete old one
    const { data: profileData } = await supabase
      .from("user_profiles")
      .select("avatar_url")
      .eq("user_id", userData.id)
      .single();

    // Delete old avatar if exists
    if (profileData?.avatar_url) {
      const urlParts = profileData.avatar_url.split("/avatars/");
      if (urlParts.length >= 2) {
        const oldFilePath = urlParts[1];
        await supabase.storage.from("avatars").remove([oldFilePath]);
      }
    }

    // Generate file path
    const fileExt = file.name.split(".").pop();
    const fileName = `${userData.id}-${Date.now()}.${fileExt}`;
    const filePath = `${userData.id}/${fileName}`;

    // Convert File to ArrayBuffer then to Uint8Array for upload
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Upload new avatar
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, uint8Array, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Error uploading avatar:", uploadError);
      return NextResponse.json(
        { error: "Failed to upload avatar" },
        { status: 500 }
      );
    }

    // Get public URL
    const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
    const avatarUrl = data.publicUrl;

    // Update profile with new avatar URL
    const { error: updateError } = await supabase
      .from("user_profiles")
      .update({ avatar_url: avatarUrl })
      .eq("user_id", userData.id);

    if (updateError) {
      console.error("Error updating profile:", updateError);
      return NextResponse.json(
        { error: "Failed to update profile" },
        { status: 500 }
      );
    }

    return NextResponse.json({ avatarUrl });
  } catch (error) {
    console.error("Error in upload-avatar:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
