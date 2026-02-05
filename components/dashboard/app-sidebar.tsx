"use client";

import * as React from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  FileText,
  Calendar,
  Settings,
  ShieldCheck,
  UserCircle,
  ClipboardCheck,
  GraduationCap,
  PenTool,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface AppSidebarProps {
  role: "super_admin" | "admin" | "department" | "applicant";
  user: {
    full_name: string;
    email?: string;
  };
}

export function AppSidebar({ role, user }: AppSidebarProps) {
  const pathname = usePathname();

  const menuGroups = {
    super_admin: [
      {
        label: "Utama",
        items: [
          { title: "Beranda", url: "/super-admin", icon: LayoutDashboard },
          { title: "Manajemen Pengguna", url: "/super-admin/users", icon: Users },
        ],
      },
      {
        label: "Sistem",
        items: [
          { title: "Log Audit", url: "/super-admin/logs", icon: FileText },
        ],
      },
    ],
    admin: [
      {
        label: "Pendaftaran",
        items: [
          { title: "Ringkasan", url: "/admin", icon: LayoutDashboard },
          { title: "Manajemen Pendaftar", url: "/admin/applicants", icon: Users },
        ],
      },
      {
        label: "Akademik",
        items: [
          { title: "Program Studi", url: "/admin/programs", icon: GraduationCap },
          { title: "Jadwal Ujian", url: "/admin/schedules", icon: Calendar },
        ],
      },
      {
        label: "Sistem",
        items: [
          { title: "Pengaturan", url: "/admin/settings", icon: Settings },
        ],
      },
    ],
    department: [
      {
        label: "Operasional",
        items: [
          { title: "Beranda Prodi", url: "/department", icon: LayoutDashboard },
          { title: "Manajemen Pendaftar", url: "/department/applicants", icon: Users },
          { title: "Verifikasi Berkas", url: "/department/verification", icon: ClipboardCheck },
        ],
      },
      {
        label: "Seleksi",
        items: [
          { title: "Input Nilai", url: "/department/scores", icon: PenTool },
          { title: "Yudisium & Lulus", url: "/department/graduation", icon: GraduationCap },
        ],
      },
    ],
    applicant: [
      {
        label: "Menu Pendaftar",
        items: [
          { title: "Beranda", url: "/applicant", icon: LayoutDashboard },
          { title: "Profil Saya", url: "/applicant/profile", icon: UserCircle },
          { title: "Unggah Dokumen", url: "/applicant/documents", icon: FileText },
          { title: "Pilih Jadwal", url: "/applicant/schedule", icon: Calendar },
          { title: "Kartu Ujian", url: "/applicant/card", icon: ShieldCheck },
        ],
      },
    ],
  };

  return (
    <Sidebar collapsible="icon" variant="sidebar" className="border-r-2 border-sidebar-border shadow-sm">
      <SidebarHeader className="h-16 flex items-center px-4 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-3 transition-all group-data-[collapsible=icon]:gap-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div className="flex flex-col overflow-hidden group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0">
            <span className="font-bold text-sm leading-tight text-sidebar-foreground truncate">PMB PASCASARJANA</span>
            <span className="text-[10px] text-muted-foreground font-medium truncate uppercase tracking-wider">{role.replace("_", " ")}</span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {menuGroups[role].map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 px-4 py-2">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive = pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        tooltip={item.title}
                        className={cn(
                          "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200",
                          isActive 
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold" 
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        )}
                      >
                        <Link href={item.url}>
                          <item.icon size={18} className={cn(isActive ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground/70")} />
                          <span className="text-sm">{item.title}</span>
                          {isActive && <div className="ml-auto w-1 h-4 bg-emerald-600 dark:bg-emerald-400 rounded-full" />}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-sidebar-border bg-sidebar/50">
        <div className="flex items-center gap-3 px-2">
          <div className="h-9 w-9 rounded-full bg-emerald-700/10 dark:bg-emerald-400/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0 border border-emerald-500/20 shadow-sm uppercase">
            {user.full_name.charAt(0)}
          </div>
          <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="text-xs font-bold text-foreground truncate">{user.full_name}</span>
            <span className="text-[10px] text-muted-foreground truncate">{user.email || "User Aktif"}</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
