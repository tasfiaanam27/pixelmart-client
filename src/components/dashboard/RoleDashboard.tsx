
"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { LogOut, ShoppingBag, LayoutDashboard } from "lucide-react";

interface RoleDashboardProps {
  role: "admin" | "buyer" | "seller";
}

const dashboardInfo = {
  admin: {
    title: "Admin Dashboard",
    description: "Manage PixelMart and oversee marketplace activities.",
  },
  buyer: {
    title: "Buyer Dashboard",
    description: "Discover products and manage your purchases.",
  },
  seller: {
    title: "Seller Dashboard",
    description: "Manage your digital products and grow your business.",
  },
};

export default function RoleDashboard({ role }: RoleDashboardProps) {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const handleLogout = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  const info = dashboardInfo[role];

  return (
    <main className="min-h-screen bg-[#F8F5F0]">
      <header className="flex items-center justify-between border-b border-[#E8DED2] bg-white px-6 py-4 sm:px-10">
        <a href="/" className="flex items-center gap-2">
          <ShoppingBag className="text-[#80583F]" size={25} />
          <span className="text-xl font-bold text-[#38291F]">
            PixelMart
          </span>
        </a>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl border border-[#E3D8CC] px-4 py-2 text-sm font-medium text-[#38291F] transition hover:bg-[#F8F5F0]"
        >
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-12 sm:px-10">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#B88962]">
            {role} workspace
          </p>

          <h1 className="text-3xl font-bold text-[#38291F]">
            {info.title}
          </h1>

          <p className="mt-2 text-[#806F61]">
            {info.description}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8DED2] bg-white p-8 shadow-sm">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFE7DC]">
            <LayoutDashboard className="text-[#80583F]" size={24} />
          </div>

          <h2 className="text-xl font-semibold text-[#38291F]">
            Welcome, {session?.user.name || "User"}!
          </h2>

          <p className="mt-2 text-sm text-[#806F61]">
            You are signed in as a {role}.
          </p>

          <p className="mt-5 text-sm text-[#9B8A7B]">
            Your {role} workspace is ready. Marketplace features will appear here.
          </p>
        </div>
      </section>
    </main>
  );
}
