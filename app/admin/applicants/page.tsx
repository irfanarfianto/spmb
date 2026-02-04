import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { ApplicantsTable } from "@/components/admin/applicants-table";
import { Users } from "lucide-react";

export default function AdminApplicantsPage() {
  return (
    <SharedDashboardLayout role="admin" title="Manajemen Pendaftar">
      <div className="bg-card border rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b bg-muted/30">
          <h3 className="font-bold flex items-center gap-2">
             <Users className="text-emerald-600" size={20} /> Data Semua Pendaftar
          </h3>
          <p className="text-xs text-muted-foreground">
            Kelola data akun pendaftar yang masuk ke dalam sistem.
          </p>
        </div>
        <div className="p-6">
           <ApplicantsTable />
        </div>
      </div>
    </SharedDashboardLayout>
  );
}
