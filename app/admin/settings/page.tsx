import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { GraduationPeriodToggle } from "@/components/admin/graduation-period";
import { RegistrationPeriodConfig } from "@/components/admin/registration-period";

export default function AdminSettingsPage() {
  return (
    <SharedDashboardLayout role="admin" title="System Settings">
      <div className="grid gap-8 max-w-4xl">
        {/* Registration Schedule */}
        <RegistrationPeriodConfig />

        {/* Graduation Period */}
        <GraduationPeriodToggle />
      </div>
    </SharedDashboardLayout>
  );
}
