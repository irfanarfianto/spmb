import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { VerificationClient } from "@/components/department/verification-client";

export default function DepartmentVerificationPage() {
  return (
    <SharedDashboardLayout role="department" title="Verifikasi Berkas Pendaftar">
      <VerificationClient />
    </SharedDashboardLayout>
  );
}
