import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Wallet } from "lucide-react";

import { logoutAction } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth";

import "./globals.css";

export const metadata: Metadata = {
  title: "MyMoni | Escrow-backed currency exchange",
  description:
    "MyMoni is a web platform for foreign exchange transfers with built-in escrow protection, fraud scoring, and operations workflows.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#07111f] text-white antialiased">
        <div className="relative isolate min-h-screen overflow-hidden">
          <div className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(circle_at_top,rgba(17,94,89,0.35),transparent_55%),radial-gradient(circle_at_right,rgba(37,99,235,0.28),transparent_45%)]" />
          <header className="sticky top-0 z-20 border-b border-white/10 bg-[#07111f]/80 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
              <Link href="/" className="flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-400/15 p-2 text-emerald-200 ring-1 ring-emerald-400/25">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-semibold tracking-tight">MyMoni</p>
                  <p className="text-xs text-zinc-400">Escrow-backed FX marketplace</p>
                </div>
              </Link>

              <nav className="hidden items-center gap-6 text-sm text-zinc-300 md:flex">
                <Link href="/#features">Features</Link>
                <Link href="/#integrations">Integrations</Link>
                <Link href="/#launch">Launch plan</Link>
                {user ? (
                  <>
                    <Link href={user.role === "ADMIN" ? "/admin" : "/dashboard"}>Dashboard</Link>
                    <form action={logoutAction}>
                      <button className="rounded-full border border-white/10 px-4 py-2 text-white transition hover:border-emerald-300/40 hover:bg-white/5">
                        Log out
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <Link href="/login">Log in</Link>
                    <Link
                      href="/signup"
                      className="rounded-full bg-emerald-400 px-4 py-2 font-semibold text-slate-900 transition hover:bg-emerald-300"
                    >
                      Start now
                    </Link>
                  </>
                )}
              </nav>
            </div>
          </header>

          <main>{children}</main>

          <footer className="border-t border-white/10 bg-[#050c17]">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold text-white">MyMoni</p>
                <p className="mt-2 max-w-xl text-sm text-zinc-400">
                  MVP-ready web app for currency exchange, escrow controls, fraud operations,
                  and launch planning.
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100">
                <ShieldCheck className="h-4 w-4" />
                Escrow and fraud controls are configurable per provider.
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
