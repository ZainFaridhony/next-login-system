// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: UserRow;
        Insert: UserInsert;
        Update: UserUpdate;
      };
      user_profiles: {
        Row: UserProfileRow;
        Insert: UserProfileInsert;
        Update: UserProfileUpdate;
      };
    };
  };
}

// User types
export interface UserRow {
  id: string;
  clerk_user_id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserInsert {
  id?: string;
  clerk_user_id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  image_url?: string | null;
}

export interface UserUpdate {
  email?: string;
  first_name?: string | null;
  last_name?: string | null;
  image_url?: string | null;
  updated_at?: string;
}

// User Profile types
export interface UserProfileRow {
  id: string;
  user_id: string;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfileInsert {
  id?: string;
  user_id: string;
  bio?: string | null;
  avatar_url?: string | null;
}

export interface UserProfileUpdate {
  bio?: string | null;
  avatar_url?: string | null;
  updated_at?: string;
}

// Combined user with profile
export interface UserWithProfile extends UserRow {
  profile: UserProfileRow | null;
}

// Clerk webhook event types
export interface ClerkWebhookEvent {
  data: {
    id: string;
    email_addresses: Array<{
      email_address: string;
      id: string;
    }>;
    first_name: string | null;
    last_name: string | null;
    image_url: string | null;
  };
  type: string;
}
