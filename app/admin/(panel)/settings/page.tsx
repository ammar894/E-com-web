import SettingsForm from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { getLiveStore } from "@/lib/store";

export default async function SettingsPage() {
  await requireAdmin();
  const { settings } = await getLiveStore();
  return <><h1>Settings</h1><SettingsForm settings={settings} /></>;
}
