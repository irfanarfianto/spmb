import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { GraduationClient } from "@/components/department/graduation-client";

export default function DepartmentGraduationPage() {
  return (
    <SharedDashboardLayout role="department" title="Yudisium & Kelulusan">
      <GraduationClient />
    </SharedDashboardLayout>
  );
}
