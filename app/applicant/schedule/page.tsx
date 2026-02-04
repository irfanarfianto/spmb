import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { ScheduleSelectionForm } from "@/components/applicant/schedule-form";

export default function SchedulePage() {
  return (
    <SharedDashboardLayout role="applicant" title="Pilih Jadwal Ujian">
      <div className="bg-card p-8 rounded-2xl border shadow-sm">
        <p className="text-muted-foreground mb-8">
          Silakan pilih sesi ujian yang Anda inginkan. Perhatikan bahwa setiap sesi memiliki kuota terbatas.
        </p>
        <ScheduleSelectionForm />
      </div>
    </SharedDashboardLayout>
  );
}
