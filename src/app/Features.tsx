export default function Features() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <h2 className="mb-12 text-center text-4xl font-bold">
        Features
      </h2>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-white/10 p-6">
          Smart Reminders
        </div>

        <div className="rounded-3xl border border-white/10 p-6">
          AI Memory
        </div>

        <div className="rounded-3xl border border-white/10 p-6">
          Geofencing
        </div>
      </div>
    </section>
  );
}