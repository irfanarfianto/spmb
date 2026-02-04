import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { ApplicantsTable } from "@/components/admin/applicants-table";

export default function ApplicantsManagementPage() {
  return (
    <SharedDashboardLayout role="department" title="Manajemen Pendaftar">
      <div className="space-y-6">
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg text-emerald-800 text-sm">
           <h3 className="font-bold mb-1">Manajemen Akun Pendaftar</h3>
           <p>Gunakan halaman ini untuk mencari data pendaftar, memperbaiki kesalahan nama, atau menghapus akun spam.</p>
        </div>
        <ApplicantsTable />
      </div>
    </SharedDashboardLayout>
  );
}
