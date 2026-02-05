import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { Users, ShieldAlert, Key, Settings } from "lucide-react";
import { GlobalSettingsForm } from "@/components/admin/global-settings-form";
import { createClient } from "@/lib/supabase/server";
import { MenuCard } from "@/components/ui-premium/menu-card";

export default async function SuperAdminDashboard() {
  const initialSettings = await getSettings();
  
  return (
    <SharedDashboardLayout role="super_admin" title="Super Admin Control Center">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
        <MenuCard 
          title="Manage Admins"
          description="Add or remove system administrators."
          icon={Users}
          href="/super-admin/users"
          buttonText="Open Management"
          variant="emerald"
        />

        <MenuCard 
          title="System Logs"
          description="Monitor all administrative actions."
          icon={ShieldAlert}
          href="/super-admin/logs"
          buttonText="View Logs"
          variant="zinc"
        />

        <MenuCard 
          title="Access Control"
          description="Manage API keys and permissions."
          icon={Key}
          buttonText="Manage Access"
          variant="zinc"
        />
      </div>

      <div className="mt-12">
        <div className="flex items-center gap-3 mb-8">
           <div className="p-3 bg-muted rounded-2xl">
              <Settings size={28} className="text-muted-foreground" />
           </div>
           <div>
              <h2 className="text-2xl font-bold tracking-tight">Maintenance & Global Settings</h2>
              <p className="text-muted-foreground text-sm font-medium">Konfigurasi operasional sistem dan status pendaftaran real-time.</p>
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
  const { data } = await supabase.from("settings").select("*");
  
  const settings = {
    is_registration_open: true,
    maintenance_mode: false
  };

  data?.forEach(s => {
    try {
      if (s.key === 'is_registration_open') settings.is_registration_open = JSON.parse(s.value);
      if (s.key === 'maintenance_mode') settings.maintenance_mode = JSON.parse(s.value);
    } catch (e) {
      if (s.key === 'is_registration_open') settings.is_registration_open = s.value === 'true';
      if (s.key === 'maintenance_mode') settings.maintenance_mode = s.value === 'true';
    }
  });

  return settings;
}

