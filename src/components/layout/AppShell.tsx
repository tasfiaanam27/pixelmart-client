"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isDashboard = pathname.startsWith("/dashboard");

  // Dashboard pages use their own layout.
  if (isDashboard) {
    return <>{children}</>;
  }

  // All other pages use the public website layout.
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F5F0]">
      <Navbar />

      <div className="flex flex-1 flex-col">
        {children}
      </div>

      <Footer />
    </div>
  );
}
