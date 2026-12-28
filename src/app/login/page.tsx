
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight, ShoppingBag } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result.error) {
        throw new Error(result.error.message || "Login failed");
      }

      const sessionResult = await authClient.getSession();

      if (sessionResult.error || !sessionResult.data?.user) {
        throw new Error("Unable to retrieve your session. Please try again.");
      }

      const user = sessionResult.data.user as typeof sessionResult.data.user & {
        role?: string;
      };

      const dashboardRoutes: Record<string, string> = {
        admin: "/dashboard/admin",
        buyer: "/dashboard/buyer",
        seller: "/dashboard/seller",
      };

      router.push(dashboardRoutes[user.role || "buyer"] || "/dashboard/buyer");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F5F0] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#38291F] text-white">
            <ShoppingBag size={22} />
          </div>
          <span className="text-2xl font-bold text-[#38291F]">PixelMart</span>
        </Link>

        <div className="rounded-3xl border border-[#E8DED2] bg-white p-8 shadow-sm sm:p-10">
          <div className="mb-8 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#B88962]">
              Welcome Back
            </p>
            <h1 className="text-3xl font-bold text-[#38291F]">
              Sign in to PixelMart
            </h1>
            <p className="mt-3 text-sm text-[#806F61]">
              Access your account and explore your creative marketplace.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#38291F]">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 text-sm text-[#38291F] outline-none transition focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#38291F]">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 pr-12 text-sm text-[#38291F] outline-none transition focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#806F61]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#38291F] px-5 py-3.5 font-semibold text-white transition hover:bg-[#80583F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-7 border-t border-[#EEE6DD] pt-6 text-center">
            <p className="text-sm text-[#806F61]">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-semibold text-[#80583F] hover:underline">
                Create Account
              </Link>
            </p>
          </div>
        </div>

        <Link href="/" className="mt-6 block text-center text-sm text-[#806F61] hover:text-[#38291F]">
          ← Back to Homepage
        </Link>
      </div>
    </main>
  );
}
