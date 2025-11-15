import { Navbar } from "@/components/layouts/navbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container mx-auto py-8 px-4">{children}</main>
    </div>
  );
}
