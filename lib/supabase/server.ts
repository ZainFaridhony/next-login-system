import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types";

// Create a supabase client for server-side operations with service role key
// This has admin privileges and should only be used in server-side code
export const createServerSupabaseClient = () => {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
};
