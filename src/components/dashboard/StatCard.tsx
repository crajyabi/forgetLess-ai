"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

interface StatCardProps {
  title: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  tone?: "cyan" | "green" | "yellow" | "red" | "blue" | "violet" | "zinc";
}

const toneClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
  cyan: "text-cyan-300 bg-cyan-400/10 border-cyan-300/20",
  green: "text-emerald-300 bg-emerald-400/10 border-emerald-300/20",
  yellow: "text-amber-300 bg-amber-400/10 border-amber-300/20",
  red: "text-rose-300 bg-rose-400/10 border-rose-300/20",
  blue: "text-sky-300 bg-sky-400/10 border-sky-300/20",
  violet: "text-violet-300 bg-violet-400/10 border-violet-300/20",
  zinc: "text-zinc-200 bg-white/5 border-white/10",
};

export default function StatCard({ title, value, detail, icon: Icon, tone = "zinc" }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="glass-panel p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--app-muted)]">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-normal">{value}</p>
        </div>
        <div className={`rounded-lg border p-2.5 ${toneClasses[tone]}`}>
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </div>
      {detail && <p className="mt-4 text-sm text-[var(--app-muted)]">{detail}</p>}
    </motion.div>
  );
}
