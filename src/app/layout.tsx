import "./globals.css";
import "leaflet/dist/leaflet.css";
import type { Metadata, Viewport } from "next";
import Sidebar from "@/components/Sidebar";
import PWARegister from "@/components/layout/PWARegister";
import ReminderAutomation from "@/components/layout/ReminderAutomation";

export const metadata: Metadata = {
  title: "ForgetLess AI",
  description: "AI-powered reminder and memory assistant",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "ForgetLess AI",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Sidebar />
        <ReminderAutomation />
        <PWARegister />

        <div className="app-shell pb-20 md:ml-64 md:pb-0">
          {children}
        </div>
      </body>
    </html>
  );
}
