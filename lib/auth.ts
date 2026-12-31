import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "admin_session";
const DAYS = 7;

const configured = () => Boolean(process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET);

// The password is part of the key, so changing it signs everyone out.
const sign = (value: string) =>
  createHmac("sha256", `${process.env.SESSION_SECRET}:${process.env.ADMIN_PASSWORD}`)
    .update(value)
    .digest("hex");

const same = (a: string, b: string) => {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
};

export async function isAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !configured()) return false;
  const [expires, signature] = token.split(".");
  return Boolean(signature) && same(signature, sign(expires)) && Number(expires) > Date.now();
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function signIn(password: string): Promise<string | null> {
  if (!configured()) return "Set ADMIN_PASSWORD and SESSION_SECRET in .env.local, then restart the site.";
  if (!same(password, process.env.ADMIN_PASSWORD!)) {
    await new Promise((r) => setTimeout(r, 1000)); // slows down guessing
    return "That password isn't right. Try again.";
  }
  const expires = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: (await headers()).get("x-forwarded-proto") === "https",
    path: "/",
    maxAge: DAYS * 86400,
  });
  return null;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}
