"use client";

import type { Route } from "next";
import Link from "next/link";
import type { PropsWithChildren, ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "neutral",
}: PropsWithChildren<{ tone?: "neutral" | "success" | "warning" | "danger" }>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide",
        tone === "neutral" && "bg-white/10 text-white/80 ring-1 ring-white/15",
        tone === "success" && "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/30",
        tone === "warning" && "bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/30",
        tone === "danger" && "bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/30",
      )}
    >
      {children}
    </span>
  );
}

export function Card({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-[0_20px_80px_-30px_rgba(59,130,246,0.5)] backdrop-blur",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-3xl space-y-3">
      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-cyan-300">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
        {title}
      </h2>
      <p className="text-base leading-7 text-slate-300 md:text-lg">{description}</p>
    </div>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: PropsWithChildren<{ href: Route; variant?: "primary" | "secondary" }>) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition",
        variant === "primary" &&
          "bg-cyan-400 text-slate-950 hover:bg-cyan-300",
        variant === "secondary" &&
          "border border-white/15 bg-white/5 text-white hover:bg-white/10",
      )}
    >
      {children}
    </Link>
  );
}

export function StatCard({
  label,
  value,
  helper,
  icon,
}: {
  label: string;
  value: string;
  helper: string;
  icon: ReactNode;
}) {
  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <div className="text-cyan-300">{icon}</div>
      </div>
      <p className="text-3xl font-semibold text-white">{value}</p>
      <p className="text-sm text-slate-400">{helper}</p>
    </Card>
  );
}
