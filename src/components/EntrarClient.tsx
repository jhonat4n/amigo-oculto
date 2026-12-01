"use client";

import Link from "next/link";
import { LoginForm } from "@/components/forms/LoginForm";

export function EntrarClient() { return <main className="center-page"><section className="glass-card narrow-card"><p className="eyebrow">Rever meu resultado</p><h1>Entre no seu sorteio</h1><p className="muted">Use o mesmo nome e PIN que você cadastrou.</p><LoginForm /><p className="center muted small"><Link className="text-link" href="/">Ainda não participei</Link></p></section></main>; }
