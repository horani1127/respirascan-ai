import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { AdminSettingsForm } from "@/components/admin-settings-form";

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <DisclaimerBanner compact />
      <AdminSettingsForm />
    </div>
  );
}
