import type { Metadata } from "next";
import { LockKeyhole } from "lucide-react";
import { AdminLoginForm } from "@/components/forms/AdminLoginForm";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { getAdminSession } from "@/lib/session";
import { resolveRoute } from "@/lib/routes";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Admin | Amigo chocolate" };

export default async function AdminLoginPage() {
  const destination = resolveRoute("/admin/login", false, Boolean(await getAdminSession()));
  if (destination) redirect(destination);
  return <main className="auth-shell"><ScreenHeader backHref="/" className="auth-topbar" /><Card className="auth-card"><div className="auth-icon"><LockKeyhole size={22} /></div><span className="eyebrow">Área restrita</span><h1>Login do administrador</h1><p className="muted intro-copy">Acesso somente para quem organiza o sorteio.</p><AdminLoginForm /></Card></main>;
}
