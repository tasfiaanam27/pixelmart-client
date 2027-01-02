"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Layers, LogOut, Menu, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
    const router = useRouter();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const { data: session, isPending } = authClient.useSession();

    const user = session?.user;
    const role =
        (user as { role?: string } | undefined)?.role || "buyer";

    const dashboardPath = `/dashboard/${role}`;

    const closeMenu = () => setIsMenuOpen(false);

    const handleLogout = async () => {
        await authClient.signOut();
        closeMenu();
        router.replace("/");
        router.refresh();
    };

    const navLinkClass =
        "text-sm font-medium text-[#806F61] transition-colors hover:text-[#80583F]";

    const mobileLinkClass =
        "block rounded-lg px-4 py-3 text-sm font-medium text-[#806F61] transition-colors hover:bg-[#EFE7DC] hover:text-[#80583F]";

    return (
        <header className="sticky top-0 z-50 w-full border-b border-[#E8DED2] bg-[#F8F5F0]/95 backdrop-blur-md">
            <nav className="mx-auto flex h-[68px] max-w-[1600px] items-center justify-between gap-2 px-3 sm:px-6 md:px-12">

                {/* Logo */}
                <Link
                    href="/"
                    onClick={closeMenu}
                    className="flex shrink-0 items-center gap-2"
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#80583F] text-white sm:h-10 sm:w-10">
                        <Layers size={21} strokeWidth={2} />
                    </div>

                    <span className="text-lg font-bold tracking-tight text-[#38291F] sm:text-xl">
                        Pixel<span className="text-[#B88962]">Mart</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-8 md:flex">
                    <Link href="/" className={navLinkClass}>
                        Home
                    </Link>

                    <Link href="/explore" className={navLinkClass}>
                        Explore Products
                    </Link>


                    <Link href="/become-a-seller" className={navLinkClass}>
                        Become a Seller
                    </Link>
                </div>

                {/* Desktop Authentication */}
                <div className="hidden items-center gap-3 md:flex">
                    {!isPending && !session ? (
                        <>
                            <Link
                                href="/login"
                                className="text-base font-semibold text-[#38291F] transition-colors hover:text-[#80583F]"
                            >
                                Login
                            </Link>

                            <Link
                                href="/register"
                                className="rounded-full bg-[#80583F] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#68452F]"
                            >
                                Register
                            </Link>
                        </>
                    ) : !isPending && session ? (
                        <>
                            <Link
                                href={dashboardPath}
                                className="text-base font-semibold text-[#38291F] transition-colors hover:text-[#80583F]"
                            >
                                Dashboard
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex items-center gap-1.5 rounded-full border border-[#DCCBB8] px-4 py-2 text-sm font-medium text-[#38291F] transition-colors hover:bg-[#EFE7DC]"
                            >
                                <LogOut size={15} />
                                Logout
                            </button>
                        </>
                    ) : null}
                </div>

                {/* Mobile Authentication + Menu */}
                <div className="flex shrink-0 items-center gap-2 md:hidden">
                    {!isPending && !session ? (
                        <>
                            <Link
                                href="/login"
                                className="px-1.5 py-2 text-sm font-semibold text-[#38291F] transition-colors hover:text-[#80583F] sm:px-2"
                            >
                                Login
                            </Link>

                            <Link
                                href="/register"
                                className="rounded-full bg-[#80583F] px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#68452F] sm:px-4 sm:text-sm"
                            >
                                Register
                            </Link>
                        </>
                    ) : !isPending && session ? (
                        <>
                            <Link
                                href={dashboardPath}
                                className="whitespace-nowrap px-1.5 py-2 text-xs font-semibold text-[#38291F] transition-colors hover:text-[#80583F] sm:px-2 sm:text-sm"
                            >
                                Dashboard
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex items-center gap-1 rounded-full border border-[#DCCBB8] px-2.5 py-2 text-xs font-medium text-[#38291F] transition-colors hover:bg-[#EFE7DC] sm:px-3 sm:text-sm"
                            >
                                <LogOut size={14} />
                                Logout
                            </button>
                        </>
                    ) : null}

                    <button
                        type="button"
                        onClick={() => setIsMenuOpen((prev) => !prev)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#38291F] transition-colors hover:bg-[#EFE7DC] sm:h-10 sm:w-10"
                        aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={isMenuOpen}
                        aria-controls="mobile-navigation"
                    >
                        {isMenuOpen ? <X size={22} /> : <Menu size={23} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Dropdown */}
            {isMenuOpen && (
                <div
                    id="mobile-navigation"
                    className="border-t border-[#E8DED2] bg-[#F8F5F0] px-4 pb-5 pt-3 shadow-lg md:hidden sm:px-6"
                >
                    <div className="mx-auto flex max-w-[1600px] flex-col gap-1">
                        <Link href="/" onClick={closeMenu} className={mobileLinkClass}>
                            Home
                        </Link>

                        <Link href="/explore" onClick={closeMenu} className={mobileLinkClass}>
                            Explore Products
                        </Link>

                        

                        <Link href="/become-a-seller" onClick={closeMenu} className={mobileLinkClass}>
                            Become a Seller
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}

