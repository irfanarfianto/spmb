import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { SchedulesManager } from "@/components/admin/schedules-manager";

export default function AdminSchedulesPage() {
  return (
    <SharedDashboardLayout role="admin" title="Manage Exam Schedules">
      <SchedulesManager />
    </SharedDashboardLayout>
  );
}
