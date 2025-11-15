import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm">
        <Card className="w-full max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold">Next.js Login System</CardTitle>
            <CardDescription className="text-lg mt-2">
              A production-ready authentication boilerplate
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                Built with Next.js 14, Clerk, Supabase, and shadcn/ui
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Button asChild size="lg">
                  <Link href="/sign-in">Sign In</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/sign-up">Sign Up</Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
              </div>
            </div>

            <div className="mt-8 space-y-2">
              <h3 className="font-semibold text-lg">Features:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Email/Password & Social Authentication (Google, GitHub)</li>
                <li>Email Verification & Password Reset</li>
                <li>Protected Routes & Middleware</li>
                <li>User Profile Management</li>
                <li>Avatar Upload to Supabase Storage</li>
                <li>Dark Mode Support</li>
                <li>Responsive Design</li>
                <li>Row Level Security (RLS) Policies</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
