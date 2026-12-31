import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { isAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return <main className="login"><h1>Shop admin</h1><LoginForm /></main>;
}
