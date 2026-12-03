import { AdminClient } from "@/components/AdminClient";
import { getAdminSession } from "@/lib/session";
import { resolveRoute } from "@/lib/routes";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const destination = resolveRoute("/admin", false, Boolean(await getAdminSession()));
  if (destination) redirect(destination);
  return <AdminClient />;
}
