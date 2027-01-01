import type { Metadata } from "next";
import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { logout } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { countNewOrders, getLiveStore } from "@/lib/store";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [{ settings }, newOrders] = await Promise.all([getLiveStore(), countNewOrders()]);
  return (
    <div className="admin">
      <header className="admin-head">
        <div className="wrap">
          <Link href="/" className="logo">{settings.storeName}</Link>
          <AdminNav newOrders={newOrders} />
          <form action={logout}><button className="text-btn">Sign out</button></form>
        </div>
      </header>
      <main className="wrap page">
        {!settings.whatsapp && (
          <p className="notice">
            Your WhatsApp number isn&apos;t set, so chat buttons don&apos;t reach you yet. <Link href="/admin/settings">Add your number</Link>
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
