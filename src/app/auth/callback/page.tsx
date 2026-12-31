"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const completeLogin = async () => {
      try {
        const result = await authClient.getSession();

        if (!active) return;

        if (result.error || !result.data?.user) {
          router.replace("/login?error=google");
          return;
        }

        const user = result.data.user as typeof result.data.user & {
          role?: string;
        };

        const routes: Record<string, string> = {
          admin: "/dashboard/admin",
          seller: "/dashboard/seller",
          buyer: "/dashboard/buyer",
        };

        router.replace(routes[user.role || "buyer"] || "/dashboard/buyer");
        router.refresh();
      } catch {
        if (active) router.replace("/login?error=google");
      }
    };

    completeLogin();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#F8F5F0]">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#DCCBB8] border-t-[#80583F]" />
        <p className="font-medium text-[#38291F]">
          Completing your Google sign-in...
        </p>
      </div>
    </main>
  );
}
