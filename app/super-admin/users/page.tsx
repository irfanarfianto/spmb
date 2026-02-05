import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { CreateUserForm } from "@/components/admin/create-user-form";
import { createClient } from "@/lib/supabase/server";
import { StaffTable } from "@/components/admin/staff-table";

export default async function UserManagementPage() {
  const supabase = await createClient();
  
  // Ambil daftar admin, department staff, dan super admin
  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .in("role", ["super_admin", "admin", "department"])
    .order("updated_at", { ascending: false });

  return (
    <SharedDashboardLayout role="super_admin" title="User Management">
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Kolom Kiri: Form Tambah User */}
        <div className="lg:col-span-1">
          <CreateUserForm />
        </div>

        {/* Kolom Kanan: Daftar User Eksis */}
        <div className="lg:col-span-2">
          <StaffTable initialUsers={users || []} />
        </div>
      </div>
    </SharedDashboardLayout>
  );
}
