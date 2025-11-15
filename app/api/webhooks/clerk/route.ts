import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  // Get the headers
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Error occurred -- no svix headers", {
      status: 400,
    });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your webhook secret
  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET || "");

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Error occurred", {
      status: 400,
    });
  }

  // Handle the webhook
  const eventType = evt.type;
  const supabase = createServerSupabaseClient();

  if (eventType === "user.created") {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;

    try {
      // Insert user into Supabase
      const { error } = await supabase.from("users").insert({
        clerk_user_id: id,
        email: email_addresses[0].email_address,
        first_name: first_name || null,
        last_name: last_name || null,
        image_url: image_url || null,
      });

      if (error) {
        console.error("Error creating user in Supabase:", error);
        return new Response("Error creating user", { status: 500 });
      }

      console.log(`User ${id} created in Supabase`);
    } catch (error) {
      console.error("Error in user.created webhook:", error);
      return new Response("Error occurred", { status: 500 });
    }
  }

  if (eventType === "user.updated") {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;

    try {
      // Update user in Supabase
      const { error } = await supabase
        .from("users")
        .update({
          email: email_addresses[0].email_address,
          first_name: first_name || null,
          last_name: last_name || null,
          image_url: image_url || null,
        })
        .eq("clerk_user_id", id);

      if (error) {
        console.error("Error updating user in Supabase:", error);
        return new Response("Error updating user", { status: 500 });
      }

      console.log(`User ${id} updated in Supabase`);
    } catch (error) {
      console.error("Error in user.updated webhook:", error);
      return new Response("Error occurred", { status: 500 });
    }
  }

  if (eventType === "user.deleted") {
    const { id } = evt.data;

    try {
      // Delete user from Supabase (will cascade to user_profiles)
      const { error } = await supabase
        .from("users")
        .delete()
        .eq("clerk_user_id", id);

      if (error) {
        console.error("Error deleting user from Supabase:", error);
        return new Response("Error deleting user", { status: 500 });
      }

      console.log(`User ${id} deleted from Supabase`);
    } catch (error) {
      console.error("Error in user.deleted webhook:", error);
      return new Response("Error occurred", { status: 500 });
    }
  }

  return new Response("Webhook processed successfully", { status: 200 });
}
