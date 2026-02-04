import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { DocumentUploadForm } from "@/components/applicant/upload-form";

export default function DocumentsPage() {
  return (
    <SharedDashboardLayout role="applicant" title="Unggah Dokumen">
      <div className="bg-card p-8 rounded-2xl border shadow-sm">
        <p className="text-muted-foreground mb-8">
          Unggah ijazah dan pas foto Anda sesuai dengan ketentuan yang berlaku.
        </p>
        <DocumentUploadForm />
      </div>
    </SharedDashboardLayout>
  );
}
