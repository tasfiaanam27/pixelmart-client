"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface CartItem {
  productId: string;
  name: string;
  thumbnail: string;
  price: number;
  quantity: number;
  sellerId: string;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);

export default function CartPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("pixelmart-cart") || "[]"
      );

      setItems(Array.isArray(saved) ? saved : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveCart = (nextItems: CartItem[]) => {
    setItems(nextItems);
    localStorage.setItem("pixelmart-cart", JSON.stringify(nextItems));
  };

  const updateQuantity = (
    productId: string,
    change: number
  ) => {
    const nextItems = items
      .map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: Math.min(
                20,
                Math.max(1, item.quantity + change)
              ),
            }
          : item
      );

    saveCart(nextItems);
  };

  const removeItem = (productId: string) => {
    saveCart(
      items.filter((item) => item.productId !== productId)
    );
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleCheckout = async () => {
    setError("");

    if (!session?.user) {
      router.push(
        `/login?callbackURL=${encodeURIComponent("/cart")}`
      );
      return;
    }

    const user = session.user as { role?: string };

    if (user.role !== "buyer") {
      setError("Only Buyer accounts can purchase products.");
      return;
    }

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setCheckingOut(true);

    try {
      const response = await fetch(
        `${API_URL}/api/orders/checkout`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            items: items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
            })),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.checkoutUrl) {
        throw new Error(
          result.message || "Unable to start checkout."
        );
      }

      window.location.assign(result.checkoutUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to proceed to checkout."
      );
      setCheckingOut(false);
    }
  };

  if (loading || isPending) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F8F5F0]">
        <Loader2 className="animate-spin text-[#80583F]" size={32} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F5F0]">
      <section className="border-b border-[#E9DED2] bg-[#F2EBE2]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A47755]">
            Your Selection
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-manrope)] text-3xl font-bold text-[#38291F] sm:text-4xl">
            Shopping Cart
          </h1>
          <p className="mt-2 text-sm text-[#806C5C]">
            Review your digital products before checkout.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {error && (
          <p className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-[#E9DED2] bg-white px-6 py-16 text-center">
            <ShoppingCart
              size={42}
              className="mx-auto text-[#A88970]"
            />
            <h2 className="mt-4 text-xl font-bold text-[#38291F]">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm text-[#897969]">
              Explore the marketplace and find something you love.
            </p>
            <Link
              href="/explore"
              className="mt-6 inline-flex rounded-xl bg-[#80583F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#68452F]"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_350px]">
            <section className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.productId}
                  className="flex flex-col gap-4 rounded-2xl border border-[#E9DED2] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-[#F0E9E0] sm:aspect-square sm:w-28">
                    {item.thumbnail && (
                      <Image
                        src={item.thumbnail}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="112px"
                        className="object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productId}`}
                      className="font-semibold text-[#38291F] hover:text-[#80583F]"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-2 text-sm font-bold text-[#80583F]">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center gap-3 rounded-xl border border-[#E9DED2] px-2 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, -1)
                        }
                        aria-label="Decrease quantity"
                        className="p-1 text-[#80583F]"
                      >
                        <Minus size={15} />
                      </button>
                      <span className="min-w-5 text-center text-sm font-semibold text-[#38291F]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, 1)
                        }
                        aria-label="Increase quantity"
                        className="p-1 text-[#80583F]"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-lg p-2 text-[#A47755] transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <p className="min-w-24 text-right font-bold text-[#38291F]">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </article>
              ))}

              <Link
                href="/explore"
                className="inline-flex items-center gap-2 pt-3 text-sm font-semibold text-[#80583F] hover:text-[#38291F]"
              >
                <ArrowLeft size={16} />
                Continue Shopping
              </Link>
            </section>

            <aside className="rounded-2xl border border-[#E9DED2] bg-white p-6">
              <h2 className="text-lg font-bold text-[#38291F]">
                Order Summary
              </h2>

              <div className="mt-6 flex justify-between text-sm text-[#806C5C]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-[#806C5C]">
                <span>Discount</span>
                <span>{formatPrice(0)}</span>
              </div>

              <div className="mt-5 border-t border-[#E9DED2] pt-5">
                <div className="flex justify-between gap-3">
                  <span className="font-bold text-[#38291F]">
                    Final Amount
                  </span>
                  <span className="text-xl font-bold text-[#80583F]">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#9A8878]">
                  Final prices and discounts will be verified by the server
                  before payment.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={checkingOut}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#80583F] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#68452F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {checkingOut && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                {checkingOut ? "Connecting to Stripe..." : "Proceed to Checkout"}
              </button>

              <p className="mt-4 text-center text-xs text-[#9A8878]">
                Secure payment powered by Stripe.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
