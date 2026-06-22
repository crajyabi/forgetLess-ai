"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Brain,
  CalendarClock,
  CheckCircle2,
  Clock3,
  ListChecks,
  MapPin,
  Plus,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import Skeleton from "@/components/ui/Skeleton";
import { calculateReminderAnalytics, getReminderCategory } from "@/lib/analytics";
import { supabase } from "@/lib/supabase";
import type { Reminder } from "@/types/reminder";

function formatActivityDate(reminder: Reminder) {
  const value = reminder.updated_at || reminder.created_at || reminder.reminder_date;

  if (!value) {
    return "No date";
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString();
}

export default function DashboardPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReminders = useCallback(async () => {
    const { data, error: loadError } = await supabase
      .from("reminders")
      .select("*")
      .order("id", { ascending: false });

    if (loadError) {
      setError(loadError.message);
    } else {
      setReminders((data || []) as Reminder[]);
      setError(null);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadReminders();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadReminders]);

  const analytics = useMemo(() => calculateReminderAnalytics(reminders), [reminders]);
  const maxCategoryCount = Math.max(...analytics.categoryBreakdown.map((category) => category.count), 1);

  async function deleteReminder(id: number) {
    const confirmed = window.confirm("Delete this reminder?");

    if (!confirmed) {
      return;
    }

    await supabase.from("reminders").delete().eq("id", id);
    await loadReminders();
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="app-page"
    >
      <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-2.5 py-1 text-xs font-medium text-cyan-200">
            <Brain className="size-3.5" aria-hidden="true" />
            ForgetLess AI
          </p>
          <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">Dashboard</h1>
          <p className="mt-2 text-sm text-[var(--app-muted)]">Live memory, completion, and behavior analytics.</p>
        </div>

        <Link href="/reminders" className="premium-button w-fit">
          <Plus className="size-4" aria-hidden="true" />
          New Reminder
        </Link>
      </header>

      {error && (
        <div className="mb-5 rounded-lg border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Reminders" value={analytics.totalReminders} icon={ListChecks} tone="blue" />
            <StatCard title="Completed" value={analytics.completedReminders} icon={CheckCircle2} tone="green" />
            <StatCard title="Pending" value={analytics.pendingReminders} icon={Clock3} tone="yellow" />
            <StatCard title="Due Today" value={analytics.todayReminders} icon={CalendarClock} tone="cyan" />
            <StatCard title="Upcoming" value={analytics.upcomingReminders} icon={TrendingUp} tone="violet" />
            <StatCard title="Overdue" value={analytics.overdueReminders} icon={Activity} tone="red" />
            <StatCard title="Memory Score" value={`${analytics.memoryScore}%`} icon={Brain} tone="cyan" />
            <StatCard title="Completion Rate" value={`${analytics.completionRate}%`} icon={Target} tone="green" />
          </section>

          <section className="mt-5 grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="glass-panel p-5">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">Category Breakdown</h2>
                  <p className="text-sm text-[var(--app-muted)]">{analytics.geofenceReminders} location-aware reminders</p>
                </div>
                <BarChart3 className="size-5 text-cyan-300" aria-hidden="true" />
              </div>

              <div className="space-y-4">
                {analytics.categoryBreakdown.length === 0 ? (
                  <p className="text-sm text-[var(--app-muted)]">No category data yet.</p>
                ) : (
                  analytics.categoryBreakdown.map((category) => (
                    <div key={category.category}>
                      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                        <span className="capitalize">{category.category}</span>
                        <span className="text-[var(--app-muted)]">
                          {category.completed}/{category.count} complete
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-cyan-300"
                          style={{ width: `${(category.count / maxCategoryCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="glass-panel p-5">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">Smart Insights</h2>
                  <p className="text-sm text-[var(--app-muted)]">Behavioral signals from your reminder history.</p>
                </div>
                <Brain className="size-5 text-violet-300" aria-hidden="true" />
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {analytics.insights.map((insight) => (
                  <div key={insight} className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm">
                    {insight}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-5 glass-panel p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">Recent Activity</h2>
                <p className="text-sm text-[var(--app-muted)]">Latest reminder changes and upcoming memory points.</p>
              </div>
              <MapPin className="size-5 text-rose-300" aria-hidden="true" />
            </div>

            <div className="space-y-3">
              {analytics.recentActivity.length === 0 ? (
                <p className="text-sm text-[var(--app-muted)]">No reminders yet.</p>
              ) : (
                analytics.recentActivity.map((reminder) => (
                  <article key={reminder.id} className="rounded-lg border border-white/10 bg-white/5 p-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">{reminder.title}</h3>
                          <span className="status-pill border-cyan-300/20 bg-cyan-400/10 text-cyan-200">
                            {getReminderCategory(reminder)}
                          </span>
                          <span className="status-pill border-white/10 bg-white/5 text-[var(--app-muted)]">
                            {reminder.completed ? "Completed" : "Pending"}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-[var(--app-muted)]">
                          {formatActivityDate(reminder)}
                          {reminder.location ? `, ${reminder.location}` : ""}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteReminder(reminder.id)}
                        className="danger-button w-fit"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </motion.main>
  );
}
