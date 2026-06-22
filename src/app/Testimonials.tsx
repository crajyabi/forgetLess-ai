"use client";

import { motion } from "motion/react";

const testimonials = [
  {
    name: "Abinash",
    role: "Student",
    text: "ForgetLess AI helped me remember assignments, exams and daily tasks."
  },
  {
    name: "Rahul",
    role: "Freelancer",
    text: "The location-based reminders are incredibly useful."
  },
  {
    name: "Priya",
    role: "Product Designer",
    text: "Feels like having a second brain that remembers everything."
  }
];

export default function Testimonials() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-32">
      <h2 className="mb-4 text-center text-5xl font-bold">
        Loved By Early Users
      </h2>

      <p className="mb-16 text-center text-zinc-400">
        Real feedback from people using ForgetLess AI.
      </p>

      <div className="grid gap-8 md:grid-cols-3">
        {testimonials.map((item, index) => (
          <motion.div
            key={index}
            whileHover={{
              y: -10,
              scale: 1.03
            }}
            className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl"
          >
            <div className="mb-4 text-yellow-400">
              ★★★★★
            </div>

            <p className="mb-6 text-zinc-300">
              &quot;{item.text}&quot;
            </p>

            <div>
              <h3 className="font-semibold">
                {item.name}
              </h3>

              <p className="text-sm text-zinc-500">
                {item.role}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
