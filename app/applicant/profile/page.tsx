import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { ProfileForm } from "@/components/applicant/profile-form";

export default function ProfilePage() {
  return (
    <SharedDashboardLayout role="applicant" title="Informasi Data Diri">
      <div className="bg-card p-8 rounded-2xl border shadow-sm">
        <p className="text-muted-foreground mb-8">
          Silakan isi nama lengkap Anda dengan benar dan pilih program studi yang ingin Anda tuju.
        </p>
        <ProfileForm />
      </div>
    </SharedDashboardLayout>
  );
}
