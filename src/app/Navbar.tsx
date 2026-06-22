"use client";

import { motion } from "motion/react";

export default function Navbar() {
  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="mx-auto mt-4 flex max-w-7xl items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-6 py-4 backdrop-blur-xl">

        <h1 className="text-xl font-bold">
          ForgetLess AI
        </h1>

        <div className="hidden gap-8 text-zinc-400 md:flex">
          <a href="#">Features</a>
          <a href="#">How It Works</a>
          <a href="#">Pricing</a>
          <a href="#">FAQ</a>
        </div>

        <button className="rounded-xl bg-white px-5 py-2 text-black">
          Get Started
        </button>

      </div>
    </motion.nav>
  );
}