"use client";

import { motion } from "motion/react";

export default function Hero() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-6 text-white">

      {/* Background Glow */}
      <div className="absolute left-0 top-0 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[180px]" />
      <div className="absolute bottom-0 right-0 h-[500px] w-[500px] rounded-full bg-purple-600/20 blur-[180px]" />

      {/* Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:70px_70px]" />

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-6 w-fit rounded-full border border-white/10 bg-white/5 px-5 py-2 backdrop-blur-xl"
        >
          AI Powered Memory Assistant
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-5xl text-center text-6xl font-bold leading-tight md:text-8xl"
        >
          Never Forget
          <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
            {" "}Anything Again
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mx-auto mt-8 max-w-3xl text-center text-lg text-zinc-400 md:text-xl"
        >
          Smart reminders powered by AI, location awareness,
          memory intelligence and contextual notifications.
        </motion.p>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-10 flex flex-wrap justify-center gap-4"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="rounded-2xl bg-white px-8 py-4 font-semibold text-black"
          >
            Start Free
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            className="rounded-2xl border border-white/10 bg-white/5 px-8 py-4 backdrop-blur-xl"
          >
            Book Demo
          </motion.button>
        </motion.div>

        {/* Floating Cards */}
        <div className="mt-24 grid gap-6 md:grid-cols-3">

          <motion.div
            whileHover={{
              y: -10,
              scale: 1.03
            }}
            className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
          >
            <div className="mb-3 text-3xl">🧠</div>

            <h3 className="mb-2 text-xl font-semibold">
              AI Memory
            </h3>

            <p className="text-zinc-400">
              Ask the AI what you forgot and get intelligent recall suggestions.
            </p>
          </motion.div>

          <motion.div
            whileHover={{
              y: -10,
              scale: 1.03
            }}
            className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
          >
            <div className="mb-3 text-3xl">📍</div>

            <h3 className="mb-2 text-xl font-semibold">
              Geofencing
            </h3>

            <p className="text-zinc-400">
              Trigger reminders when arriving or leaving locations.
            </p>
          </motion.div>

          <motion.div
            whileHover={{
              y: -10,
              scale: 1.03
            }}
            className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
          >
            <div className="mb-3 text-3xl">⚡</div>

            <h3 className="mb-2 text-xl font-semibold">
              Instant Notifications
            </h3>

            <p className="text-zinc-400">
              Never miss important tasks, groceries, meetings or deadlines.
            </p>
          </motion.div>

        </div>

      </div>
    </section>
  );
}