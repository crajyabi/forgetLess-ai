"use client";

import { motion } from "motion/react";

const steps = [
  {
    title: "Create Reminder",
    description: "Add tasks, groceries, meetings or anything important."
  },
  {
    title: "AI Understands Context",
    description: "ForgetLess AI learns when and where reminders matter."
  },
  {
    title: "Get Smart Notification",
    description: "Receive reminders at the perfect moment."
  }
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-32">
      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="mb-20 text-center text-5xl font-bold"
      >
        How It Works
      </motion.h2>

      <div className="grid gap-8 md:grid-cols-3">
        {steps.map((step, index) => (
          <motion.div
            key={index}
            whileHover={{
              y: -10,
              scale: 1.03
            }}
            className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl"
          >
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-lg font-bold">
              {index + 1}
            </div>

            <h3 className="mb-3 text-2xl font-semibold">
              {step.title}
            </h3>

            <p className="text-zinc-400">
              {step.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}