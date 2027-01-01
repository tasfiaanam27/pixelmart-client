"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  ShoppingCart,
  CreditCard,
  MessageSquare,
  Menu,
  X,
  LogOut,
  Home,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
  },
  {
    label: "User Management",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    label: "Seller Applications",
    href: "/dashboard/admin/sellers",
    icon: Store,
  },
  {
    label: "Product Management",
    href: "/dashboard/admin/products",
    icon: Package,
  },
  {
    label: "Order Management",
    href: "/dashboard/admin/orders",
    icon: ShoppingCart,
  },
  {
    label: "Payment Management",
    href: "/dashboard/admin/payments",
    icon: CreditCard,
  },
  {
    label: "Review Management",
    href: "/dashboard/admin/reviews",
    icon: MessageSquare,
  },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user as
    | { role?: string; name?: string; email?: string }
    | undefined;

  const role = user?.role?.toLowerCase();

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (role !== "admin") {
      router.replace("/unauthorized");
    }
  }, [session, isPending, role, router]);

  async function handleLogout() {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }

  if (isPending || !session || role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F5F0]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#DCCBB8] border-t-[#80583F]" />
          <p className="mt-4 text-sm text-[#80583F]">
            Checking Admin access...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#38291F]">
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#E8DED2] bg-[#FFFDF9] transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-[#E8DED2] px-7">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            Pixel<span className="text-[#B88962]">Mart.</span>
          </Link>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden"
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-5 py-7">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#A18B78]">
            Administration
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/dashboard/admin"
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-[#38291F] text-white shadow-sm"
                      : "text-[#725D4C] hover:bg-[#F2EBE3]"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-[#E8DED2] p-5">
          <div className="mb-4 rounded-xl bg-[#F2EBE3] p-4">
            <p className="truncate text-sm font-semibold text-[#38291F]">
              {user?.name || "Administrator"}
            </p>
            <p className="mt-1 truncate text-xs text-[#806B5A]">
              {user?.email}
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#80583F]">
              Admin Account
            </p>
          </div>

          <Link
            href="/"
            className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#725D4C] hover:bg-[#F2EBE3]"
          >
            <Home size={18} />
            Back to marketplace
          </Link>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-700 hover:bg-red-50"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-[#E8DED2] bg-[#FFFDF9]/95 px-5 backdrop-blur sm:px-8">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 hover:bg-[#F2EBE3] lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div>
            <p className="text-sm font-semibold text-[#38291F]">
              Admin Workspace
            </p>
            <p className="text-xs text-[#9A8878]">
              Manage your PixelMart marketplace
            </p>
          </div>
        </header>

        <div className="p-4 sm:p-7 lg:p-9">{children}</div>
      </div>
    </div>
  );
}