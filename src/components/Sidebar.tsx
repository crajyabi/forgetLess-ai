"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Bot,
  CalendarCheck,
  LayoutDashboard,
  Settings,
} from "lucide-react";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/reminders",
    label: "Reminders",
    icon: CalendarCheck,
  },
  {
    href: "/assistant",
    label: "Assistant",
    icon: Bot,
  },
  {
    href: "/notifications",
    label: "Alerts",
    icon: Bell,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const items = useMemo(() => navItems, []);

  return (
    <>
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-white/10 bg-black/55 p-5 backdrop-blur-2xl md:block">
        <Link href="/dashboard" className="mb-8 flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-lg bg-cyan-300 text-black">
            <CalendarCheck className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-normal">ForgetLess AI</h1>
            <p className="text-xs text-zinc-400">Memory OS</p>
          </div>
        </Link>

        <nav className="flex flex-col gap-2">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  active
                    ? "bg-white text-black"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-lg border border-white/10 bg-black/75 p-1.5 backdrop-blur-2xl md:hidden">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] transition ${
                active ? "bg-white text-black" : "text-zinc-300"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
