import { ensureDrawIfDue } from "@/lib/close-registration";
import type { Metadata } from "next";
import { AdminClient } from "@/components/AdminClient";
import { getAdminSession } from "@/lib/session";
import { resolveRoute } from "@/lib/routes";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Admin | Amigo chocolate" };

export default async function AdminPage() {
  const destination = resolveRoute("/admin", false, Boolean(await getAdminSession()));
  if (destination) redirect(destination);
  await ensureDrawIfDue();
  return <AdminClient />;
}
