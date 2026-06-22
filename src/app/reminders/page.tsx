"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  Filter,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import LocationPicker from "@/components/reminders/LocationPicker";
import { getReminderCategory, isReminderOverdue } from "@/lib/analytics";
import { notifyUser } from "@/lib/notifications";
import { buildNextRecurringReminder, getRecurringLabel, hasRecurrence } from "@/lib/recurrence";
import { supabase } from "@/lib/supabase";
import {
  DEFAULT_RADIUS_METERS,
  REMINDER_CATEGORIES,
  REMINDER_PRIORITIES,
  type Reminder,
  type ReminderFormValues,
  type ReminderInsert,
  type ReminderUpdate,
  type RecurringType,
} from "@/types/reminder";

const emptyForm: ReminderFormValues = {
  title: "",
  description: "",
  reminder_date: "",
  reminder_time: "",
  location: "",
  category: "general",
  priority: "medium",
  latitude: null,
  longitude: null,
  radius: DEFAULT_RADIUS_METERS,
  recurring_type: "none",
  custom_interval: 7,
};

const allFilters = {
  search: "",
  date: "",
  category: "all",
  status: "all",
  priority: "all",
  location: "all",
};

type Filters = typeof allFilters;

interface SupabaseLikeError {
  message?: string;
  details?: string;
  code?: string;
}

function isMissingColumnError(error: SupabaseLikeError | null) {
  if (!error) {
    return false;
  }

  const message = `${error.message || ""} ${error.details || ""}`.toLowerCase();
  return message.includes("schema cache") || message.includes("column") || error.code === "PGRST204";
}

function toLegacyPayload(payload: ReminderInsert | ReminderUpdate) {
  return {
    title: payload.title,
    description: payload.description,
    reminder_date: payload.reminder_date,
    reminder_time: payload.reminder_time,
    location: payload.location,
    completed: payload.completed,
  };
}

async function insertReminderPayload(payload: ReminderInsert) {
  const result = await supabase.from("reminders").insert([payload]);

  if (result.error && isMissingColumnError(result.error)) {
    return supabase.from("reminders").insert([toLegacyPayload(payload)]);
  }

  return result;
}

async function updateReminderPayload(id: number, payload: ReminderUpdate) {
  const result = await supabase.from("reminders").update(payload).eq("id", id);

  if (result.error && isMissingColumnError(result.error)) {
    return supabase.from("reminders").update(toLegacyPayload(payload)).eq("id", id);
  }

  return result;
}

function normalizeRecurringType(values: ReminderFormValues): RecurringType {
  if (values.recurring_type === "custom" || values.recurring_type.startsWith("custom:")) {
    return `custom:${Math.max(1, values.custom_interval || 1)}`;
  }

  return values.recurring_type || "none";
}

function formToPayload(values: ReminderFormValues): ReminderInsert {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    reminder_date: values.reminder_date || null,
    reminder_time: values.reminder_time || null,
    location: values.location.trim(),
    completed: false,
    category: values.category || "general",
    priority: values.priority || "medium",
    latitude: values.latitude,
    longitude: values.longitude,
    radius: values.radius || DEFAULT_RADIUS_METERS,
    recurring_type: normalizeRecurringType(values),
    updated_at: new Date().toISOString(),
  };
}

function reminderToForm(reminder: Reminder): ReminderFormValues {
  const recurringType = reminder.recurring_type || "none";
  const customInterval = recurringType.startsWith("custom:")
    ? Number(recurringType.split(":")[1]) || 7
    : 7;

  return {
    title: reminder.title || "",
    description: reminder.description || "",
    reminder_date: reminder.reminder_date || "",
    reminder_time: reminder.reminder_time || "",
    location: reminder.location || "",
    category: reminder.category || getReminderCategory(reminder),
    priority: reminder.priority || "medium",
    latitude: reminder.latitude,
    longitude: reminder.longitude,
    radius: reminder.radius || DEFAULT_RADIUS_METERS,
    recurring_type: recurringType.startsWith("custom:") ? "custom" : recurringType,
    custom_interval: customInterval,
  };
}

function formatDate(reminder: Reminder) {
  if (!reminder.reminder_date) {
    return "No date";
  }

  return `${reminder.reminder_date}${reminder.reminder_time ? ` at ${reminder.reminder_time}` : ""}`;
}

interface ReminderFieldsProps {
  values: ReminderFormValues;
  onChange: (values: Partial<ReminderFormValues>) => void;
}

function ReminderFields({ values, onChange }: ReminderFieldsProps) {
  const recurringValue = values.recurring_type.startsWith("custom:") ? "custom" : values.recurring_type;

  function updateLocation(value: { latitude: number; longitude: number; radius: number }) {
    onChange({
      latitude: value.latitude,
      longitude: value.longitude,
      radius: value.radius,
      location: values.location || `${value.latitude.toFixed(5)}, ${value.longitude.toFixed(5)}`,
    });
  }

  return (
    <div className="space-y-4">
      <input
        placeholder="Title"
        value={values.title}
        onChange={(event) => onChange({ title: event.target.value })}
        className="input-field"
      />

      <textarea
        placeholder="Description"
        value={values.description}
        onChange={(event) => onChange({ description: event.target.value })}
        className="input-field min-h-24 resize-none"
      />

      <div className="grid gap-3 md:grid-cols-2">
        <input
          type="date"
          value={values.reminder_date}
          onChange={(event) => onChange({ reminder_date: event.target.value })}
          className="input-field"
        />

        <input
          type="time"
          value={values.reminder_time}
          onChange={(event) => onChange({ reminder_time: event.target.value })}
          className="input-field"
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <select
          value={values.category}
          onChange={(event) => onChange({ category: event.target.value })}
          className="input-field"
        >
          {REMINDER_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={values.priority}
          onChange={(event) => onChange({ priority: event.target.value })}
          className="input-field"
        >
          {REMINDER_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <select
          value={recurringValue}
          onChange={(event) => {
            const nextValue = event.target.value;
            onChange({
              recurring_type:
                nextValue === "custom" ? `custom:${values.custom_interval || 7}` : nextValue,
            });
          }}
          className="input-field"
        >
          <option value="none">No repeat</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="custom">Custom</option>
        </select>

        {recurringValue === "custom" ? (
          <input
            type="number"
            min={1}
            value={values.custom_interval}
            onChange={(event) => {
              const interval = Math.max(1, Number(event.target.value) || 1);
              onChange({
                custom_interval: interval,
                recurring_type: `custom:${interval}`,
              });
            }}
            className="input-field"
          />
        ) : (
          <div className="input-field flex items-center text-[var(--app-muted)]">
            {getRecurringLabel(values.recurring_type)}
          </div>
        )}
      </div>

      <input
        placeholder="Location"
        value={values.location}
        onChange={(event) => onChange({ location: event.target.value })}
        className="input-field"
      />

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-[var(--app-muted)]">Radius</span>
          <span>{values.radius} m</span>
        </div>
        <input
          type="range"
          min={25}
          max={2000}
          step={25}
          value={values.radius}
          onChange={(event) => onChange({ radius: Number(event.target.value) })}
          className="w-full accent-cyan-300"
        />
      </div>

      <LocationPicker
        latitude={values.latitude}
        longitude={values.longitude}
        radius={values.radius}
        onChange={updateLocation}
      />
    </div>
  );
}

export default function RemindersPage() {
  const [form, setForm] = useState<ReminderFormValues>(emptyForm);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [editForm, setEditForm] = useState<ReminderFormValues>(emptyForm);
  const [filters, setFilters] = useState<Filters>(allFilters);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    const interval = window.setInterval(loadReminders, 30000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
    };
  }, [loadReminders]);

  const categories = useMemo(() => {
    const discovered = reminders.map(getReminderCategory);
    return Array.from(new Set([...REMINDER_CATEGORIES, ...discovered])).sort();
  }, [reminders]);

  const filteredReminders = useMemo(() => {
    return reminders.filter((reminder) => {
      const category = getReminderCategory(reminder);
      const haystack = [
        reminder.title,
        reminder.description,
        reminder.location,
        reminder.priority,
        category,
      ]
        .join(" ")
        .toLowerCase();

      if (filters.search && !haystack.includes(filters.search.toLowerCase())) return false;
      if (filters.date && reminder.reminder_date !== filters.date) return false;
      if (filters.category !== "all" && category !== filters.category) return false;
      if (filters.priority !== "all" && reminder.priority !== filters.priority) return false;
      if (filters.status === "completed" && !reminder.completed) return false;
      if (filters.status === "pending" && reminder.completed) return false;
      if (filters.status === "overdue" && !isReminderOverdue(reminder)) return false;
      if (filters.location === "with-location" && (reminder.latitude == null || reminder.longitude == null)) return false;
      if (filters.location === "without-location" && reminder.latitude != null && reminder.longitude != null) return false;

      return true;
    });
  }, [filters, reminders]);

  const updateForm = useCallback(
  (values: Partial<ReminderFormValues>) => {
    setForm((current) => ({ ...current, ...values }));
  },
  []
);

const updateEditForm = useCallback(
  (values: Partial<ReminderFormValues>) => {
    setEditForm((current) => ({ ...current, ...values }));
  },
  []
);

  async function saveReminder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }

    setSaving(true);
    const payload = formToPayload(form);
    const { error: saveError } = await insertReminderPayload(payload);

    if (saveError) {
      setError(saveError.message);
    } else {
      setForm(emptyForm);
      await loadReminders();
      notifyUser({
        title: "Reminder saved",
        body: payload.title,
        category: "AI Suggestion",
        dedupeKey: `saved:${Date.now()}`,
      });
    }

    setSaving(false);
  }

  async function updateReminder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingReminder || !editForm.title.trim()) {
      return;
    }

    setSaving(true);
    const payload = {
      ...formToPayload(editForm),
      completed: Boolean(editingReminder.completed),
    };
    const { error: updateError } = await updateReminderPayload(editingReminder.id, payload);

    if (updateError) {
      setError(updateError.message);
    } else {
      setEditingReminder(null);
      await loadReminders();
    }

    setSaving(false);
  }

  async function deleteReminder(id: number) {
    const confirmed = window.confirm("Delete this reminder?");

    if (!confirmed) {
      return;
    }

    await supabase.from("reminders").delete().eq("id", id);
    await loadReminders();
  }

  async function toggleCompleted(reminder: Reminder) {
    const nextCompleted = !reminder.completed;
    const { error: updateError } = await updateReminderPayload(reminder.id, {
      completed: nextCompleted,
      updated_at: new Date().toISOString(),
    });

    if (updateError) {
      setError(updateError.message);
      return;
    }

    if (nextCompleted && hasRecurrence(reminder.recurring_type)) {
      const nextReminder = buildNextRecurringReminder(reminder);

      if (nextReminder) {
        await insertReminderPayload(nextReminder);
        notifyUser({
          title: "Next reminder created",
          body: nextReminder.title,
          category: "AI Suggestion",
          dedupeKey: `recurrence:${reminder.id}:${nextReminder.reminder_date || ""}`,
        });
      }
    }

    await loadReminders();
  }

  function openEditModal(reminder: Reminder) {
    setEditingReminder(reminder);
    setEditForm(reminderToForm(reminder));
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
            <Bell className="size-3.5" aria-hidden="true" />
            Memory Manager
          </p>
          <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">Reminders</h1>
          <p className="mt-2 text-sm text-[var(--app-muted)]">
            {reminders.length} total, {filteredReminders.length} visible
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFilters(allFilters)}
          className="secondary-button w-fit"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset Filters
        </button>
      </header>

      {error && (
        <div className="mb-5 rounded-lg border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(360px,0.85fr)_1.15fr]">
        <form onSubmit={saveReminder} className="glass-panel p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Create Reminder</h2>
              <p className="text-sm text-[var(--app-muted)]">Date, location, category, priority, recurrence.</p>
            </div>
            <Plus className="size-5 text-cyan-300" aria-hidden="true" />
          </div>

          <ReminderFields values={form} onChange={updateForm} />

          <button type="submit" disabled={saving} className="premium-button mt-5 w-full justify-center">
            <Plus className="size-4" aria-hidden="true" />
            {saving ? "Saving" : "Save Reminder"}
          </button>
        </form>

        <section className="space-y-5">
          <div className="glass-panel p-4">
            <div className="mb-4 flex items-center gap-2">
              <Filter className="size-4 text-cyan-300" aria-hidden="true" />
              <h2 className="font-semibold">Search & Filter</h2>
            </div>

            <div className="grid gap-3 lg:grid-cols-[1.2fr_repeat(5,1fr)]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--app-muted)]" aria-hidden="true" />
                <input
                  value={filters.search}
                  onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
                  placeholder="Search"
                  className="input-field pl-9"
                />
              </label>

              <input
                type="date"
                value={filters.date}
                onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))}
                className="input-field"
              />

              <select
                value={filters.category}
                onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))}
                className="input-field"
              >
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <select
                value={filters.status}
                onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
                className="input-field"
              >
                <option value="all">All status</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>

              <select
                value={filters.priority}
                onChange={(event) => setFilters((current) => ({ ...current, priority: event.target.value }))}
                className="input-field"
              >
                <option value="all">All priority</option>
                {REMINDER_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>

              <select
                value={filters.location}
                onChange={(event) => setFilters((current) => ({ ...current, location: event.target.value }))}
                className="input-field"
              >
                <option value="all">All locations</option>
                <option value="with-location">Geofenced</option>
                <option value="without-location">No geofence</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {loading ? (
              <div className="glass-panel p-5 text-sm text-[var(--app-muted)]">Loading reminders...</div>
            ) : filteredReminders.length === 0 ? (
              <div className="glass-panel p-5 text-sm text-[var(--app-muted)]">No reminders found.</div>
            ) : (
              filteredReminders.map((reminder) => {
                const category = getReminderCategory(reminder);
                const overdue = isReminderOverdue(reminder);

                return (
                  <motion.article
                    key={reminder.id}
                    layout
                    className="glass-panel p-4"
                    whileHover={{ y: -1 }}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-semibold">{reminder.title}</h3>
                          <span
                            className={`status-pill ${
                              reminder.completed
                                ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-200"
                                : overdue
                                  ? "border-rose-300/30 bg-rose-400/10 text-rose-200"
                                  : "border-amber-300/30 bg-amber-400/10 text-amber-200"
                            }`}
                          >
                            {reminder.completed ? "Completed" : overdue ? "Overdue" : "Pending"}
                          </span>
                          <span className="status-pill border-cyan-300/20 bg-cyan-400/10 text-cyan-200">
                            {category}
                          </span>
                          {reminder.priority && (
                            <span className="status-pill border-white/10 bg-white/5 text-[var(--app-muted)]">
                              {reminder.priority}
                            </span>
                          )}
                        </div>

                        {reminder.description && (
                          <p className="mt-2 max-w-3xl text-sm text-[var(--app-muted)]">{reminder.description}</p>
                        )}

                        <div className="mt-4 grid gap-2 text-sm text-[var(--app-muted)] sm:grid-cols-2 xl:grid-cols-4">
                          <span className="inline-flex items-center gap-2">
                            <CalendarDays className="size-4 text-cyan-300" aria-hidden="true" />
                            {formatDate(reminder)}
                          </span>
                          <span className="inline-flex items-center gap-2">
                            <Clock3 className="size-4 text-amber-300" aria-hidden="true" />
                            {getRecurringLabel(reminder.recurring_type)}
                          </span>
                          <span className="inline-flex items-center gap-2">
                            <MapPin className="size-4 text-rose-300" aria-hidden="true" />
                            {reminder.location || "No location"}
                          </span>
                          <span className="inline-flex items-center gap-2">
                            <Bell className="size-4 text-emerald-300" aria-hidden="true" />
                            {reminder.latitude != null && reminder.longitude != null
                              ? `${reminder.radius || DEFAULT_RADIUS_METERS} m`
                              : "No geofence"}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCompleted(reminder)}
                          className="secondary-button"
                        >
                          <CheckCircle2 className="size-4" aria-hidden="true" />
                          {reminder.completed ? "Undo" : "Complete"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(reminder)}
                          className="secondary-button"
                        >
                          <Edit3 className="size-4" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteReminder(reminder.id)}
                          className="danger-button"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })
            )}
          </div>
        </section>
      </div>

      {editingReminder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 px-4 py-8 backdrop-blur-sm">
          <form
            onSubmit={updateReminder}
            className="glass-panel-strong mx-auto w-full max-w-3xl p-5"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">Edit Reminder</h2>
              <button
                type="button"
                onClick={() => setEditingReminder(null)}
                className="secondary-button"
                title="Close"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <ReminderFields values={editForm} onChange={updateEditForm} />

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="submit" disabled={saving} className="premium-button">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                {saving ? "Updating" : "Update"}
              </button>
              <button type="button" onClick={() => setEditingReminder(null)} className="secondary-button">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </motion.main>
  );
}
