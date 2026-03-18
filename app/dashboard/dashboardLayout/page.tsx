import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AppSidebar from "@/app/Applayout/Layout";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth guard — applies to ALL /dashboard/* pages
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/");

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />

        <SidebarInset className="flex flex-col flex-1 overflow-hidden">
          {/* Top bar */}
          <header className="flex items-center gap-3 border-b px-4 py-3 bg-background sticky top-0 z-10">
            <SidebarTrigger />
            <div className="h-4 w-px bg-border" />
            <span className="text-sm text-muted-foreground">
              Welcome back, {session.user.name}
            </span>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}