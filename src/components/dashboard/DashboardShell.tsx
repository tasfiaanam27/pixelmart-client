"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  ShoppingCart,
  CreditCard,
  MessageSquare,
  ShoppingBag,
  Star,
  UserRound,
  Plus,
  TrendingUp,
  Wallet,
  Home,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Role = "admin" | "buyer" | "seller";

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
};

const navigation: Record<Role, NavItem[]> = {
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "User Management", href: "/dashboard/admin/users", icon: Users },
    { label: "Seller Applications", href: "/dashboard/admin/sellers", icon: Store },
    { label: "Product Management", href: "/dashboard/admin/products", icon: Package },
    { label: "Order Management", href: "/dashboard/admin/orders", icon: ShoppingCart },
    { label: "Payment Management", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "Review Management", href: "/dashboard/admin/reviews", icon: MessageSquare },
  ],

  buyer: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
    { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star },
    { label: "My Profile", href: "/dashboard/buyer/profile", icon: UserRound },
  ],

  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    { label: "My Products", href: "/dashboard/seller/products", icon: Package },
    { label: "Add Product", href: "/dashboard/seller/products/add", icon: Plus },
    { label: "Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: Star },
    { label: "My Profile", href: "/dashboard/seller/profile", icon: UserRound },
  ],
};

const roleLabels: Record<Role, string> = {
  admin: "Admin Workspace",
  buyer: "Buyer Dashboard",
  seller: "Seller Dashboard",
};

export default function DashboardShell({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user as
    | {
        role?: string;
        name?: string;
        email?: string;
        image?: string;
      }
    | undefined;

  const actualRole = user?.role?.toLowerCase();

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (actualRole && actualRole !== role) {
      if (
        actualRole === "admin" ||
        actualRole === "seller" ||
        actualRole === "buyer"
      ) {
        router.replace(`/dashboard/${actualRole}`);
      } else {
        router.replace("/unauthorized");
      }
    }
  }, [session, isPending, actualRole, role, router]);

  const displayName =
    user?.name || (role === "admin" ? "Administrator" : role);

  const items = navigation[role];

  async function handleLogout() {
    try {
      await authClient.signOut();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  if (isPending || !session || (actualRole && actualRole !== role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F5F0]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#DCCBB8] border-t-[#80583F]" />
          <p className="mt-4 text-sm text-[#80583F]">
            Checking dashboard access...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#38291F]">
      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-[#24180F]/45 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`group/sidebar fixed inset-y-0 left-0 z-50 flex w-[4.75rem] flex-col overflow-hidden border-r border-[#E8DED2] bg-[#FFFDF9] shadow-sm transition-[width,transform] duration-300 ease-in-out hover:w-72 focus-within:w-72 ${
          mobileOpen
            ? "w-72 translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 min-h-20 items-center border-b border-[#E8DED2] px-5">
          <Link
            href="/"
            aria-label="PixelMart home"
            className="flex min-w-0 items-center"
          >
            <span className="text-[1.65rem] font-bold tracking-tight text-[#38291F]">
              P
            </span>

            <span className="ml-2 whitespace-nowrap text-2xl font-bold tracking-tight opacity-0 transition-opacity duration-200 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100">
              Pixel<span className="text-[#B88962]">Mart.</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="ml-auto rounded-lg p-2 text-[#725D4C] hover:bg-[#F2EBE3] lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2 py-6">
          <p className="mb-4 h-4 whitespace-nowrap px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A18B78] opacity-0 transition-opacity group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100">
            {role === "admin" ? "Administration" : `${role} workspace`}
          </p>

          <nav
            aria-label={`${role} navigation`}
            className="space-y-2"
          >
            {items.map((item) => {
              const Icon = item.icon;

              const active =
                item.href === `/dashboard/${role}`
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  onClick={() => setMobileOpen(false)}
                  className={`flex h-12 min-w-0 items-center gap-4 rounded-xl px-[1.05rem] text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#38291F] text-white shadow-sm"
                      : "text-[#725D4C] hover:bg-[#F2EBE3]"
                  }`}
                >
                  <Icon
                    className="h-5 w-5 min-w-5"
                    strokeWidth={1.9}
                  />

                  <span className="whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User information and actions */}
        <div className="border-t border-[#E8DED2] p-2">
          <div className="mb-2 flex min-w-0 items-center gap-3 overflow-hidden rounded-xl bg-[#F2EBE3] p-2.5">
            {user?.image ? (
              <img
                src={user.image}
                alt=""
                className="h-8 w-8 min-w-8 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 min-w-8 items-center justify-center rounded-full bg-[#E9D9C9] text-sm font-semibold text-[#80583F]">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0 whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100">
              <p className="truncate text-xs font-semibold text-[#38291F]">
                {displayName}
              </p>

              <p className="truncate text-[11px] text-[#806B5A]">
                {user?.email}
              </p>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#80583F]">
                {role === "admin" ? "Admin Account" : `${role} Account`}
              </p>
            </div>
          </div>

          <Link
            href="/"
            title="Back to marketplace"
            onClick={() => setMobileOpen(false)}
            className="flex h-11 items-center gap-4 rounded-xl px-[1.05rem] text-sm text-[#725D4C] hover:bg-[#F2EBE3]"
          >
            <Home className="h-5 w-5 min-w-5" />

            <span className="whitespace-nowrap opacity-0 transition-opacity group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100">
              Back to marketplace
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="flex h-11 w-full items-center gap-4 rounded-xl px-[1.05rem] text-left text-sm font-medium text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-5 w-5 min-w-5" />

            <span className="whitespace-nowrap opacity-0 transition-opacity group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100">
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="min-h-screen min-w-0 pl-0 transition-[padding] duration-300 lg:pl-[4.75rem]">
        {/* Top navigation */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E8DED2] bg-[#FFFDF9]/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg border border-[#E8DED2] p-2 text-[#725D4C] hover:bg-[#F2EBE3] lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-sm font-semibold text-[#38291F]">
                {roleLabels[role]}
              </p>

              <p className="text-xs text-[#9A8878]">
                {role === "admin"
                  ? "Manage your PixelMart marketplace"
                  : "Your PixelMart workspace"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{displayName}</p>

              <p className="text-xs text-[#A18B78]">
                {role === "admin" ? "Admin Account" : `${role} Account`}
              </p>
            </div>

            {user?.image ? (
              <img
                src={user.image}
                alt={displayName}
                className="h-9 w-9 rounded-full border border-[#E8DED2] object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E9D9C9] text-sm font-semibold text-[#80583F]">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        </header>

        {/* Scrollable dashboard content */}
        <main className="min-h-[calc(100vh-4rem)] w-full px-4 py-6 sm:px-7 lg:px-9">
          {children}
        </main>
      </div>
    </div>
  );
}