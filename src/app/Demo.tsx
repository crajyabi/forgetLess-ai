"use client";

import { motion } from "motion/react";

export default function Demo() {
  return (
    <section className="relative py-32">

      <div className="mx-auto max-w-6xl px-6">

        <h2 className="mb-6 text-center text-5xl font-bold">
          See ForgetLess AI In Action
        </h2>

        <p className="mx-auto mb-20 max-w-2xl text-center text-zinc-400">
          Smart reminders appear exactly when you need them.
        </p>

        <div className="flex justify-center">

          <motion.div
            animate={{
              y: [-10, 10, -10]
            }}
            transition={{
              repeat: Infinity,
              duration: 5
            }}
            className="relative h-[650px] w-[320px] rounded-[40px] border border-white/10 bg-zinc-950 p-5 shadow-2xl"
          >

            <div className="mb-6 flex justify-center">
              <div className="h-2 w-24 rounded-full bg-zinc-700" />
            </div>

            <div className="space-y-4">

              <motion.div
                initial={{ x: -100, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                className="rounded-3xl border border-blue-500/20 bg-blue-500/10 p-4"
              >
                <h3 className="font-semibold">
                  🛒 Buy Groceries
                </h3>

                <p className="mt-2 text-sm text-zinc-400">
                  Trigger when near Reliance Mart
                </p>
              </motion.div>

              <motion.div
                initial={{ x: 100, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                className="rounded-3xl border border-purple-500/20 bg-purple-500/10 p-4"
              >
                <h3 className="font-semibold">
                  📍 Pick up Documents
                </h3>

                <p className="mt-2 text-sm text-zinc-400">
                  Trigger when leaving office
                </p>
              </motion.div>

              <motion.div
                initial={{ y: 80, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                className="rounded-3xl border border-green-500/20 bg-green-500/10 p-4"
              >
                <h3 className="font-semibold">
                  🧠 AI Suggestion
                </h3>

                <p className="mt-2 text-sm text-zinc-400">
                  You usually buy milk every Friday.
                </p>
              </motion.div>

            </div>

          </motion.div>

        </div>

      </div>

    </section>
  );
}