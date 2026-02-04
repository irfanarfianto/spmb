import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { CreateUserForm } from "@/components/admin/create-user-form";
import { createClient } from "@/lib/supabase/server";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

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
          <div className="bg-card border rounded-2xl overflow-hidden shadow-sm">
            <div className="p-6 border-b bg-muted/30">
              <h3 className="font-bold">Daftar Akun Administrator & Staf</h3>
              <p className="text-xs text-muted-foreground">Kelola hak akses untuk seluruh staf sistem.</p>
            </div>
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Nama Lengkap</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-10 text-muted-foreground italic">
                      Belum ada akun admin/staf tambahan.
                    </TableCell>
                  </TableRow>
                ) : (
                  users?.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.full_name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'admin' ? 'default' : 'outline'} className="capitalize">
                          {u.role}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </SharedDashboardLayout>
  );
}
