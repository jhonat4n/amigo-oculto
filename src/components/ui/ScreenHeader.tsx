import { APP_NAME } from "@/lib/constants";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Candy, LogOut } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function ScreenHeader({ backHref, backLabel = "Voltar para o início", showLogin = false, onLogout, className = "" }: { backHref?: string; backLabel?: string; showLogin?: boolean; onLogout?: () => void; className?: string }) {
  return (
    <header className={`screen-header ${className}`}>
      {backHref ? <Link href={backHref} className="back-link"><ArrowLeft size={16} /> {backLabel}</Link> : <Link href="/" className="brand"><span className="brand-mark"><Candy size={18} /></span><span>{APP_NAME}</span></Link>}
      <div className="header-tools"><ThemeToggle />{showLogin && <Link href="/entrar" className="nav-link">Já participo <ArrowRight size={15} /></Link>}{onLogout && <button type="button" className="nav-link header-logout" onClick={onLogout}><LogOut size={15} /> Sair</button>}</div>
    </header>
  );
}
