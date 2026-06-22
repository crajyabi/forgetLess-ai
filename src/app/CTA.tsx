"use client";

import { motion } from "motion/react";

export default function CTA() {
  return (
    <section className="relative overflow-hidden py-32">

      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-cyan-500/10" />

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        className="relative mx-auto max-w-5xl px-6 text-center"
      >
        <h2 className="mb-6 text-6xl font-bold">
          Stop Forgetting.
        </h2>

        <p className="mb-10 text-xl text-zinc-400">
          Let AI remember things for you.
        </p>

        <button className="rounded-2xl bg-white px-10 py-5 text-lg font-semibold text-black">
          Get Started Free
        </button>
      </motion.div>

    </section>
  );
}