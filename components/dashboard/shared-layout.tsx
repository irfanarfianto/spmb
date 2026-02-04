import { createClient } from "@/lib/supabase/server";
import { AuthButton } from "@/components/auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { redirect } from "next/navigation";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { Separator } from "@/components/ui/separator";

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: "super_admin" | "admin" | "department" | "applicant";
  title: string;
}

export default async function DashboardLayout({
  children,
  role,
  title,
}: DashboardLayoutProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Double check profile role for extra safety
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .single();

  if (profile?.role !== role) {
    redirect("/");
  }

  return (
    <SidebarProvider>
      <AppSidebar role={role} user={{ full_name: profile.full_name, email: profile.email }} />
      <SidebarInset className="bg-background">
        {/* Header Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between px-6 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10 transition-all">
          <div className="flex items-center gap-4">
            <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-emerald-600 transition-colors" />
            <Separator orientation="vertical" className="h-4 bg-border" />
            <div className="flex flex-col">
              <h1 className="text-sm font-bold text-foreground leading-none">{title}</h1>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-1">Sistem PMB Pascasarjana UIN Gus Dur</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:block">
              <ThemeSwitcher />
            </div>
            <AuthButton />
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 p-6 md:p-8">
           <div className="max-w-screen-2xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
              {children}
           </div>
        </main>

        <footer className="border-t py-4 px-6 bg-muted/20">
          <div className="flex flex-col md:flex-row justify-between items-center gap-2 text-[10px] font-medium text-muted-foreground tracking-wide uppercase">
            <div>&copy; {new Date().getFullYear()} UIN KH. ABDURRAHMAN WAHID - SISTEM AKADEMIK</div>
            <div className="flex items-center gap-4">
              <span>Keamanan Teraudit</span>
              <span>v2.4.1-stabil</span>
            </div>
          </div>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  );
}
