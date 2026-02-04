import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { ProgramsManager } from "@/components/admin/programs-manager";

export default function AdminProgramsPage() {
  return (
    <SharedDashboardLayout role="admin" title="Manajemen Program Studi">
       <ProgramsManager />
    </SharedDashboardLayout>
  );
}
