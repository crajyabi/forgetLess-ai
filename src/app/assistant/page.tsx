"use client";

import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bot, Brain, MapPin, Send, Sparkles } from "lucide-react";
import { useGeolocation } from "@/hooks/useGeolocation";
import { answerMemoryQuestion } from "@/lib/assistant";
import { calculateReminderAnalytics } from "@/lib/analytics";
import { notifyUser } from "@/lib/notifications";
import { supabase } from "@/lib/supabase";
import type { Reminder } from "@/types/reminder";

const prompts = [
  "What is due today?",
  "What is pending?",
  "What is overdue?",
  "What reminders are near me?",
  "What should I prioritize?",
  "What tasks are health related?",
  "What tasks are study related?",
];

export default function AssistantPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);
  const geolocation = useGeolocation({ enabled: true, watch: true });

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

  async function askAssistant(event?: FormEvent<HTMLFormElement>, overrideQuestion?: string) {
    event?.preventDefault();
    const nextQuestion = overrideQuestion || question;
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: nextQuestion,
          reminders,
        }),
      });

      const data = await res.json();

      setQuestion(nextQuestion);
      setAnswer(data.answer);
    } catch (error) {
      console.error(error);
      setAnswer("Failed to contact AI assistant.");
    }

    if (
      nextQuestion.toLowerCase().includes("prioritize") ||
      nextQuestion.toLowerCase().includes("suggest")
    ) {
      notifyUser({
        title: "AI suggestion",
        body: answer.split("\n")[0] || "Memory assistant response ready",
        category: "AI Suggestion",
        dedupeKey: `assistant:${Date.now()}`,
      });
    }
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="app-page"
    >
      <header className="mb-6">
        <p className="mb-2 inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-300/10 px-2.5 py-1 text-xs font-medium text-violet-200">
          <Bot className="size-3.5" aria-hidden="true" />
          Local Memory Engine
        </p>
        <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">AI Assistant</h1>
        <p className="mt-2 text-sm text-[var(--app-muted)]">Context-aware answers from your reminder database.</p>
      </header>

      {error && (
        <div className="mb-5 rounded-lg border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="glass-panel p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Ask</h2>
            <Sparkles className="size-5 text-violet-300" aria-hidden="true" />
          </div>

          <form onSubmit={(event) => askAssistant(event)} className="space-y-4">
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="What am I forgetting today?"
              className="input-field min-h-28 resize-none"
            />

            <button type="submit" className="premium-button">
              <Send className="size-4" aria-hidden="true" />
              Ask AI
            </button>
          </form>

          <div className="mt-5 flex flex-wrap gap-2">
            {prompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => askAssistant(undefined, prompt)}
                className="secondary-button"
              >
                {prompt}
              </button>
            ))}
          </div>

          {answer && (
            <div className="mt-5 whitespace-pre-line rounded-lg border border-white/10 bg-white/5 p-4 text-sm leading-6">
              {answer}
            </div>
          )}
        </section>

        <section className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="glass-panel p-4">
              <Brain className="mb-3 size-5 text-cyan-300" aria-hidden="true" />
              <p className="text-2xl font-semibold">{analytics.memoryScore}%</p>
              <p className="text-sm text-[var(--app-muted)]">Memory Score</p>
            </div>
            <div className="glass-panel p-4">
              <Send className="mb-3 size-5 text-emerald-300" aria-hidden="true" />
              <p className="text-2xl font-semibold">{analytics.pendingReminders}</p>
              <p className="text-sm text-[var(--app-muted)]">Pending</p>
            </div>
            <div className="glass-panel p-4">
              <MapPin className="mb-3 size-5 text-rose-300" aria-hidden="true" />
              <p className="text-2xl font-semibold">{analytics.geofenceReminders}</p>
              <p className="text-sm text-[var(--app-muted)]">Geofenced</p>
            </div>
          </div>

          <div className="glass-panel p-5">
            <h2 className="mb-4 text-xl font-semibold">Memory Context</h2>
            {loading ? (
              <p className="text-sm text-[var(--app-muted)]">Loading...</p>
            ) : reminders.length === 0 ? (
              <p className="text-sm text-[var(--app-muted)]">No reminders found.</p>
            ) : (
              <div className="space-y-3">
                {reminders.slice(0, 8).map((reminder) => (
                  <article key={reminder.id} className="rounded-lg border border-white/10 bg-white/5 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{reminder.title}</h3>
                      <span className="status-pill border-white/10 bg-white/5 text-[var(--app-muted)]">
                        {reminder.completed ? "Completed" : "Pending"}
                      </span>
                    </div>
                    {reminder.description && (
                      <p className="mt-2 text-sm text-[var(--app-muted)]">{reminder.description}</p>
                    )}
                    <p className="mt-2 text-sm text-[var(--app-muted)]">
                      {reminder.reminder_date || "No date"}
                      {reminder.location ? `, ${reminder.location}` : ""}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </motion.main>
  );
}
