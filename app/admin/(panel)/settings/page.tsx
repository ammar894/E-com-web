import SettingsForm from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { getStore } from "@/lib/store";

export default async function SettingsPage() {
  await requireAdmin();
  const { settings } = await getStore();
  return <><h1>Settings</h1><SettingsForm settings={settings} /></>;
}
