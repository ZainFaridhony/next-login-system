import { supabase } from "./client";

export async function uploadAvatar(file: File, userId: string): Promise<string | null> {
  try {
    const fileExt = file.name.split(".").pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    // Upload file to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Error uploading avatar:", uploadError);
      return null;
    }

    // Get public URL
    const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);

    return data.publicUrl;
  } catch (error) {
    console.error("Error in uploadAvatar:", error);
    return null;
  }
}

export async function deleteAvatar(avatarUrl: string, userId: string): Promise<boolean> {
  try {
    // Extract file path from URL
    const urlParts = avatarUrl.split("/avatars/");
    if (urlParts.length < 2) return false;

    const filePath = urlParts[1];

    // Delete file from Supabase Storage
    const { error } = await supabase.storage
      .from("avatars")
      .remove([filePath]);

    if (error) {
      console.error("Error deleting avatar:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in deleteAvatar:", error);
    return false;
  }
}
