"use client";

export default function Stats() {
  return (
    <section className="py-32">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-4">

        <div className="text-center">
          <h2 className="text-5xl font-bold">
            50K+
          </h2>
          <p className="text-zinc-400">
            Reminders Created
          </p>
        </div>

        <div className="text-center">
          <h2 className="text-5xl font-bold">
            98%
          </h2>
          <p className="text-zinc-400">
            Recall Accuracy
          </p>
        </div>

        <div className="text-center">
          <h2 className="text-5xl font-bold">
            10K+
          </h2>
          <p className="text-zinc-400">
            Active Users
          </p>
        </div>

        <div className="text-center">
          <h2 className="text-5xl font-bold">
            24/7
          </h2>
          <p className="text-zinc-400">
            AI Assistance
          </p>
        </div>

      </div>
    </section>
  );
}