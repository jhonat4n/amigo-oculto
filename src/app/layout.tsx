import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Playfair_Display({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: "Laço secreto | Amigo oculto",
  description: "Organize seu amigo oculto de forma simples, segura e divertida.",
  icons: { icon: "/favicon.svg" },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeCookie = (await cookies()).get("theme")?.value;
  const theme = themeCookie === "light" ? "light" : "dark";
  return (
    <html lang="pt-BR" data-theme={theme}>
      <body className={`${sans.variable} ${display.variable}`}>{children}</body>
    </html>
  );
}
