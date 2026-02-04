import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { Button } from "@/components/ui/button";
import { Users, ShieldAlert, Key, Settings } from "lucide-react";
import Link from "next/link";
import { GlobalSettingsForm } from "@/components/admin/global-settings-form";
import { createClient } from "@/lib/supabase/server";

export default async function SuperAdminDashboard() {
  const initialSettings = await getSettings();
  
  return (
    <SharedDashboardLayout role="super_admin" title="Super Admin Control Center">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
        <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-2xl">
          <div className="flex items-center gap-4 mb-4">
             <div className="w-12 h-12 bg-emerald-500 text-white rounded-xl flex items-center justify-center">
                <Users size={24} />
             </div>
             <div>
                <h3 className="font-bold text-emerald-950">Manage Admins</h3>
                <p className="text-xs text-emerald-700">Add or remove system administrators.</p>
             </div>
          </div>
          <Link href="/super-admin/users">
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Open Management</Button>
          </Link>
        </div>

        <div className="p-6 bg-zinc-50 border border-zinc-200 rounded-2xl">
          <div className="flex items-center gap-4 mb-4">
             <div className="w-12 h-12 bg-zinc-800 text-white rounded-xl flex items-center justify-center">
                <ShieldAlert size={24} />
             </div>
             <div>
                <h3 className="font-bold">System Logs</h3>
                <p className="text-xs text-zinc-500">Monitor all administrative actions.</p>
             </div>
          </div>
          <Link href="/super-admin/logs">
            <Button variant="outline" className="w-full">View Logs</Button>
          </Link>
        </div>

        <div className="p-6 bg-zinc-50 border border-zinc-200 rounded-2xl">
          <div className="flex items-center gap-4 mb-4">
             <div className="w-12 h-12 bg-zinc-800 text-white rounded-xl flex items-center justify-center">
                <Key size={24} />
             </div>
             <div>
                <h3 className="font-bold">Access Control</h3>
                <p className="text-xs text-zinc-500">Manage API keys and permissions.</p>
             </div>
          </div>
          <Button variant="outline" className="w-full">Manage Access</Button>
        </div>
      </div>

      <div className="mt-12">
        <div className="flex items-center gap-2 mb-6">
           <Settings size={28} className="text-zinc-400" />
           <div>
              <h2 className="text-2xl font-bold">Maintenance & Global Settings</h2>
              <p className="text-muted-foreground text-sm">Kelola variabel sistem dan status operasional pendaftaran.</p>
           </div>
        </div>
        <GlobalSettingsForm initialSettings={initialSettings} />
      </div>
    </SharedDashboardLayout>
  );
}

// Data fetching helper
async function getSettings() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("*");
  
  const settings = {
    is_registration_open: true,
    maintenance_mode: false
  };

  data?.forEach(s => {
    if (s.key === 'is_registration_open') settings.is_registration_open = s.value;
    if (s.key === 'maintenance_mode') settings.maintenance_mode = s.value;
  });

  return settings;
}

