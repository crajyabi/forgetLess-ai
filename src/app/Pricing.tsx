"use client";

import { motion } from "motion/react";

export default function Pricing() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-32">

      <h2 className="mb-4 text-center text-5xl font-bold">
        Simple Pricing
      </h2>

      <p className="mb-16 text-center text-zinc-400">
        Start free. Upgrade when you need more power.
      </p>

      <div className="grid gap-8 md:grid-cols-3">

        {/* Free */}
        <motion.div
          whileHover={{ y: -10 }}
          className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl"
        >
          <h3 className="mb-2 text-2xl font-bold">
            Free
          </h3>

          <p className="mb-6 text-zinc-400">
            Perfect for students.
          </p>

          <div className="mb-8 text-5xl font-bold">
            ₹0
          </div>

          <ul className="space-y-3 text-zinc-300">
            <li>✓ 50 reminders</li>
            <li>✓ Location reminders</li>
            <li>✓ AI suggestions</li>
          </ul>

          <button className="mt-8 w-full rounded-xl border border-white/10 py-3">
            Start Free
          </button>
        </motion.div>

        {/* Pro */}
        <motion.div
          whileHover={{
            y: -15,
            scale: 1.03
          }}
          className="rounded-3xl border border-blue-500/40 bg-gradient-to-b from-blue-500/10 to-purple-500/10 p-8 backdrop-blur-xl"
        >
          <div className="mb-4 inline-block rounded-full bg-blue-500 px-3 py-1 text-sm">
            Most Popular
          </div>

          <h3 className="mb-2 text-2xl font-bold">
            Pro
          </h3>

          <p className="mb-6 text-zinc-400">
            For power users.
          </p>

          <div className="mb-8 text-5xl font-bold">
            ₹199
            <span className="text-lg text-zinc-400">
              /month
            </span>
          </div>

          <ul className="space-y-3 text-zinc-300">
            <li>✓ Unlimited reminders</li>
            <li>✓ Smart AI memory</li>
            <li>✓ Advanced geofencing</li>
            <li>✓ Priority support</li>
          </ul>

          <button className="mt-8 w-full rounded-xl bg-white py-3 font-semibold text-black">
            Get Pro
          </button>
        </motion.div>

        {/* Team */}
        <motion.div
          whileHover={{ y: -10 }}
          className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl"
        >
          <h3 className="mb-2 text-2xl font-bold">
            Team
          </h3>

          <p className="mb-6 text-zinc-400">
            For organizations.
          </p>

          <div className="mb-8 text-5xl font-bold">
            ₹999
          </div>

          <ul className="space-y-3 text-zinc-300">
            <li>✓ Shared reminders</li>
            <li>✓ Team dashboard</li>
            <li>✓ Analytics</li>
            <li>✓ Admin controls</li>
          </ul>

          <button className="mt-8 w-full rounded-xl border border-white/10 py-3">
            Contact Sales
          </button>
        </motion.div>

      </div>

    </section>
  );
}