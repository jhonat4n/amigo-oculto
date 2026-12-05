import { EventTimer } from "@/components/EventTimer";
import { now } from "@/lib/event-config";
import { registrationDeadline } from "@/lib/server-event-config";
import { APP_NAME } from "@/lib/constants";
import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Playfair_Display({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: APP_NAME,
  openGraph: { title: APP_NAME, description: "Uma troca de chocolates com carinho." },
  description: "Organize seu amigo chocolate de forma simples, segura e divertida.",
  icons: { icon: "/favicon.svg" },
};

export const dynamic = "force-dynamic";

export async function generateViewport(): Promise<Viewport> {
  const theme = (await cookies()).get("theme")?.value;
  // Same base colors as --background-deep in globals.css.
  return { themeColor: theme === "light" ? "#f4e5cf" : "#160d09" };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeCookie = (await cookies()).get("theme")?.value;
  const theme = themeCookie === "light" ? "light" : "dark";
  return (
    <html lang="pt-BR" data-theme={theme}>
      <body className={`${sans.variable} ${display.variable}`}><EventTimer deadline={registrationDeadline()} serverNow={now()}>{children}</EventTimer></body>
    </html>
  );
}
