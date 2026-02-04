import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { ScoresClient } from "@/components/department/scores-client";

export default function DepartmentScoresPage() {
  return (
    <SharedDashboardLayout role="department" title="Input Nilai Ujian">
      <ScoresClient />
    </SharedDashboardLayout>
  );
}
