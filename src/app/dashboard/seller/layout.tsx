"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const navigation = [
    { label: "Overview", href: "/dashboard/seller", icon: "⌂" },
    { label: "My Products", href: "/dashboard/seller/products", icon: "▤" },
    { label: "Add Product", href: "/dashboard/seller/products/add", icon: "+" },
    { label: "Sales", href: "/dashboard/seller/sales", icon: "↗" },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: "৳" },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: "☆" },
    { label: "My Profile", href: "/dashboard/seller/profile", icon: "◎" },
];

export default function SellerDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const [mobileOpen, setMobileOpen] = useState(false);

    type DashboardUser = {
        role?: string;
        image?: string;
        name?: string;
        email?: string;
    };

    const user = session?.user as DashboardUser | undefined;
    const role = user?.role?.toLowerCase();

    useEffect(() => {
        if (isPending) return;

        if (!session) {
            router.replace("/login");
            return;
        }

        if (role && role !== "seller") {
            router.replace(`/dashboard/${role}`);
        }
    }, [session, isPending, role, router]);

    async function handleLogout() {
        await authClient.signOut();
        router.replace("/login");
        router.refresh();
    }

    if (isPending || !session || (role && role !== "seller")) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F8F5F0]">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#DCCBB8] border-t-[#80583F]" />
                    <p className="mt-4 text-sm text-[#80583F]">
                        Loading your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    const displayName = user?.name || "Seller";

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
                <div className="flex h-20 items-center border-b border-[#E8DED2] px-7">
                    <Link href="/" className="text-2xl font-bold tracking-tight">
                        Pixel<span className="text-[#B88962]">Mart.</span>
                    </Link>
                </div>

                <div className="px-6 py-7">
                    <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#A18B78]">
                        Seller workspace
                    </p>

                    <nav className="space-y-2">
                        {navigation.map((item) => {
                            const active =
                                item.href === "/dashboard/seller"
                                    ? pathname === item.href
                                    : item.href === "/dashboard/seller/products"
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
                                    <span className="text-xl">{item.icon}</span>
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="mt-auto border-t border-[#E8DED2] p-6">
                    <Link
                        href="/"
                        className="mb-3 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#725D4C] hover:bg-[#F2EBE3]"
                    >
                        <span>←</span> Back to marketplace
                    </Link>

                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-700 hover:bg-red-50"
                    >
                        <span>↪</span> Sign out
                    </button>
                </div>
            </aside>

            <div className="min-h-screen lg:pl-72">
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E8DED2] bg-[#FFFDF9]/95 px-5 backdrop-blur md:px-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="rounded-lg border border-[#E8DED2] px-3 py-2 lg:hidden"
                            aria-label="Open navigation"
                        >
                            ☰
                        </button>

                        <div>
                            <p className="text-xs text-[#A18B78]">
                                Your workspace
                            </p>
                            <p className="font-semibold">Seller Dashboard</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-semibold">{displayName}</p>
                            <p className="text-xs text-[#A18B78]">Seller Account</p>
                        </div>

                        {user?.image ? (
                            <img
                                src={user.image}
                                alt={displayName}
                                className="h-10 w-10 rounded-full border border-[#E8DED2] object-cover"
                            />
                        ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E9D9C9] font-semibold text-[#80583F]">
                                {displayName.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
                    {children}
                </main>
            </div>
        </div>
    );
}