"use client";

import { useState } from "react";

const faqs = [
  {
    question: "How does geofencing work?",
    answer:
      "ForgetLess AI triggers reminders when you enter or leave selected locations."
  },
  {
    question: "Does AI learn my habits?",
    answer:
      "Yes. The AI can analyze recurring reminders and suggest patterns."
  },
  {
    question: "Can I use it on mobile?",
    answer:
      "Yes. ForgetLess AI is designed as a web app and can be installed like an app."
  },
  {
    question: "Is my data secure?",
    answer:
      "All data is stored securely and synced through cloud services."
  }
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-5xl px-6 py-32">
      <h2 className="mb-16 text-center text-5xl font-bold">
        Frequently Asked Questions
      </h2>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl"
          >
            <button
              onClick={() =>
                setOpen(open === index ? null : index)
              }
              className="flex w-full items-center justify-between p-6 text-left"
            >
              <span className="font-semibold">
                {faq.question}
              </span>

              <span>
                {open === index ? "−" : "+"}
              </span>
            </button>

            {open === index && (
              <div className="px-6 pb-6 text-zinc-400">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}