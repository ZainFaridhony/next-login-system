# Next.js Login System

A production-ready authentication and login system boilerplate built with Next.js 14, Clerk, Supabase, and shadcn/ui.

## Features

- ✨ **Modern Stack**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- 🔐 **Authentication**: Clerk for email/password and social auth (Google, GitHub)
- 🗄️ **Database**: Supabase (PostgreSQL) with Row Level Security (RLS)
- 🎨 **UI Components**: shadcn/ui with customizable themes
- 🌓 **Dark Mode**: Full dark mode support with next-themes
- 📱 **Responsive**: Mobile-first responsive design
- 🔒 **Protected Routes**: Middleware-based route protection
- 👤 **User Profiles**: Profile management with avatar upload
- 📧 **Email Verification**: Built-in email verification flow
- 🔄 **User Sync**: Automatic Clerk-to-Supabase user synchronization
- 📝 **TypeScript**: Full type safety across the application

## Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Authentication**: [Clerk](https://clerk.com/)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Language**: TypeScript
- **Form Validation**: React Hook Form + Zod

## Prerequisites

Before you begin, ensure you have:

- Node.js 18+ installed
- A [Clerk](https://clerk.com/) account
- A [Supabase](https://supabase.com/) account

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd next-login-system
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Clerk

1. Go to [Clerk Dashboard](https://dashboard.clerk.com/)
2. Create a new application
3. Enable email/password authentication
4. Enable social providers (Google, GitHub) if desired
5. Copy your API keys

### 4. Set up Supabase

1. Go to [Supabase Dashboard](https://app.supabase.com/)
2. Create a new project
3. Wait for the project to be ready
4. Go to **SQL Editor** and run the schema from `supabase/schema.sql`
5. Go to **Settings** → **API** and copy your URL and keys

### 5. Configure environment variables

Create a `.env.local` file in the root directory:

```bash
cp .env.local.example .env.local
```

Update the `.env.local` file with your credentials:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
CLERK_WEBHOOK_SECRET=whsec_xxxxx

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
SUPABASE_SERVICE_ROLE_KEY=xxxxx
```

### 6. Set up Clerk Webhook

To sync users from Clerk to Supabase:

1. Go to **Clerk Dashboard** → **Webhooks**
2. Click **Add Endpoint**
3. Enter your endpoint URL: `https://your-domain.com/api/webhooks/clerk`
4. Subscribe to these events:
   - `user.created`
   - `user.updated`
   - `user.deleted`
5. Copy the webhook secret and add it to `.env.local` as `CLERK_WEBHOOK_SECRET`

**For local development:**
- Use [ngrok](https://ngrok.com/) or [Clerk's testing domain](https://clerk.com/docs/integrations/webhooks/sync-data#testing-webhooks)
- Run: `ngrok http 3000`
- Use the ngrok URL for the webhook endpoint

### 7. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── (auth)/              # Auth pages (sign-in, sign-up)
│   │   ├── sign-in/
│   │   ├── sign-up/
│   │   └── layout.tsx
│   ├── (dashboard)/         # Protected dashboard pages
│   │   ├── dashboard/
│   │   ├── profile/
│   │   └── layout.tsx
│   ├── api/
│   │   └── webhooks/
│   │       └── clerk/       # Clerk webhook handler
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                  # shadcn/ui components
│   ├── layouts/             # Layout components (navbar)
│   └── theme-provider.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts        # Client-side Supabase client
│   │   ├── server.ts        # Server-side Supabase client
│   │   └── storage.ts       # Storage helper functions
│   └── utils.ts
├── hooks/
│   └── use-toast.ts
├── types/
│   └── index.ts             # TypeScript type definitions
├── supabase/
│   └── schema.sql           # Database schema
├── middleware.ts            # Route protection
└── package.json
```

## Database Schema

The application uses two main tables:

### Users Table
Stores basic user information synced from Clerk:
- `id` (UUID, Primary Key)
- `clerk_user_id` (Text, Unique)
- `email` (Text)
- `first_name` (Text, Nullable)
- `last_name` (Text, Nullable)
- `image_url` (Text, Nullable)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### User Profiles Table
Stores additional user profile information:
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users.id)
- `bio` (Text, Nullable)
- `avatar_url` (Text, Nullable)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### Row Level Security (RLS)

All tables have RLS policies to ensure users can only access their own data:
- Users can view and update their own data
- Service role (webhook) can insert new users
- Automatic profile creation via database trigger

### Storage Bucket

- **avatars**: Public bucket for user avatar images
- Users can only upload/delete their own avatars
- Images are organized by user ID

## Features Breakdown

### Authentication (Clerk)
- Email/password authentication
- Social authentication (Google, GitHub)
- Email verification
- Password reset
- User management
- Session handling

### User Sync (Webhook)
- Automatic user creation in Supabase when signing up
- User updates synchronized from Clerk to Supabase
- User deletion handling

### Protected Routes
- Middleware-based route protection
- Automatic redirect to sign-in for unauthenticated users
- Public routes configuration

### Profile Management
- View and edit user profile
- Upload and update avatar
- Bio editing
- Automatic avatar optimization

### UI/UX
- Dark mode support
- Responsive design
- Loading states
- Toast notifications
- Error handling

## API Routes

### Webhooks

#### POST /api/webhooks/clerk
Handles Clerk webhook events for user synchronization.

**Events:**
- `user.created`: Creates user in Supabase
- `user.updated`: Updates user in Supabase
- `user.deleted`: Deletes user from Supabase

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository in [Vercel](https://vercel.com/)
3. Add environment variables
4. Deploy
5. Update Clerk webhook URL with your production domain

### Environment Variables for Production

Make sure to set all environment variables in your deployment platform:
- All Clerk variables
- All Supabase variables
- Update redirect URLs to your production domain

### Post-Deployment

1. Update Clerk webhook endpoint to production URL
2. Test authentication flow
3. Test user creation and profile update
4. Verify avatar upload functionality

## Customization

### Styling
- Modify `app/globals.css` for global styles
- Update `tailwind.config.ts` for theme customization
- Customize shadcn/ui components in `components/ui/`

### Authentication
- Configure Clerk appearance in `app/layout.tsx`
- Add more social providers in Clerk Dashboard
- Customize sign-in/sign-up pages

### Database
- Extend `supabase/schema.sql` for additional tables
- Add RLS policies as needed
- Create additional storage buckets

## Troubleshooting

### Webhook not working
- Verify webhook secret is correct
- Check webhook endpoint is publicly accessible
- Review Clerk webhook logs
- Ensure Supabase service role key is set

### Avatar upload fails
- Check Supabase storage policies
- Verify file size is under 5MB
- Ensure bucket exists and is public

### User not syncing
- Check webhook is configured correctly
- Review API route logs
- Verify environment variables

## Security Best Practices

1. **Never commit `.env.local`** - Contains sensitive keys
2. **Use RLS policies** - All Supabase tables should have RLS enabled
3. **Validate inputs** - Use Zod for form validation
4. **Secure API routes** - Verify webhook signatures
5. **Limit file uploads** - Enforce file size and type restrictions

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you have any questions or run into issues, please:
1. Check the documentation above
2. Review [Clerk Documentation](https://clerk.com/docs)
3. Review [Supabase Documentation](https://supabase.com/docs)
4. Open an issue in this repository

## Acknowledgments

- [Next.js](https://nextjs.org/)
- [Clerk](https://clerk.com/)
- [Supabase](https://supabase.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)