"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type OrderItem = {
  productId?: string;
  name?: string;
  thumbnail?: string;
  quantity?: number;
  unitPrice?: number;
};

type Order = {
  _id: string;
  totalAmount?: number;
  paymentStatus?: string;
  orderStatus?: string;
  status?: string;
  createdAt?: string;
  items?: OrderItem[];
  transactionId?: string;
  stripeSessionId?: string;
};

type Review = {
  _id: string;
};

type ApiResponse<T> = {
  success?: boolean;
  data?: T;
  message?: string;
};

export default function BuyerDashboardPage() {
  const { data: session } = authClient.useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session) return;

    let active = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [ordersResponse, reviewsResponse] = await Promise.all([
          fetch(`${API_URL}/api/orders/my`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/reviews/my`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        if (!ordersResponse.ok) {
          throw new Error("Unable to load your purchases.");
        }

        const ordersJson: ApiResponse<Order[]> =
          await ordersResponse.json();

        const reviewsJson: ApiResponse<Review[]> =
          reviewsResponse.ok
            ? await reviewsResponse.json()
            : { data: [] };

        if (!active) return;

        setOrders(Array.isArray(ordersJson.data) ? ordersJson.data : []);
        setReviews(Array.isArray(reviewsJson.data) ? reviewsJson.data : []);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading your dashboard."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [session]);

  const successfulOrders = orders.filter(
    (order) => order.paymentStatus?.toLowerCase() === "paid"
  );

  const totalSpent = successfulOrders.reduce(
    (sum, order) => sum + Number(order.totalAmount || 0),
    0
  );

  const totalDownloads = successfulOrders.reduce(
    (sum, order) =>
      sum +
      (order.items || []).reduce(
        (itemSum, item) => itemSum + Number(item.quantity || 1),
        0
      ),
    0
  );

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 5);

  const stats = [
    {
      label: "Total Purchases",
      value: successfulOrders.length,
      icon: "▤",
      description: "Successfully paid orders",
    },
    {
      label: "Total Amount Spent",
      value: `৳${totalSpent.toLocaleString()}`,
      icon: "৳",
      description: "Across successful purchases",
    },
    {
      label: "Downloadable Items",
      value: totalDownloads,
      icon: "↓",
      description: "Items from paid orders",
    },
    {
      label: "Total Reviews",
      value: reviews.length,
      icon: "☆",
      description: "Your submitted reviews",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DCCBB8] border-t-[#80583F]" />
      </div>
    );
  }

  return (
    <div className="space-y-9">
      <section>
        <p className="text-sm font-medium text-[#A18B78]">
          YOUR ACCOUNT
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          Welcome back!
        </h1>
        <p className="mt-2 text-[#806B59]">
          Keep track of your purchases, downloads, and reviews.
        </p>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#E8DED2] bg-[#FFFDF9] p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#806B59]">
                {stat.label}
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1E7DC] text-xl text-[#80583F]">
                {stat.icon}
              </span>
            </div>
            <p className="mt-5 text-3xl font-bold">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-[#A18B78]">
              {stat.description}
            </p>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl bg-[#38291F] p-7 text-white md:p-9">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-[#DCCBB8]">
            PIXELMART MARKETPLACE
          </p>
          <h2 className="mt-3 text-2xl font-bold md:text-3xl">
            Find something inspiring.
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#E4D7CA]">
            Explore digital resources, discover new creators, and build
            your collection.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex rounded-xl bg-[#DCCBB8] px-5 py-3 text-sm font-semibold text-[#38291F] transition hover:bg-white"
          >
            Explore Products →
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E8DED2] bg-[#FFFDF9]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DED2] px-6 py-5">
          <div>
            <h2 className="text-lg font-bold">Recent Purchases</h2>
            <p className="mt-1 text-sm text-[#A18B78]">
              Your latest marketplace orders
            </p>
          </div>
          <Link
            href="/dashboard/buyer/purchases"
            className="text-sm font-semibold text-[#80583F] hover:underline"
          >
            View all →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="text-4xl">▤</div>
            <h3 className="mt-3 font-semibold">No purchases yet</h3>
            <p className="mt-1 text-sm text-[#A18B78]">
              Your purchases will appear here.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-block rounded-xl bg-[#38291F] px-5 py-3 text-sm font-semibold text-white"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#EEE5DC]">
            {recentOrders.map((order) => (
              <div
                key={order._id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-5"
              >
                <div>
                  <p className="font-semibold">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <p className="mt-1 text-xs text-[#A18B78]">
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString()
                      : "Date unavailable"}
                    {" · "}
                    {order.items?.length || 0} product(s)
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">
                    ৳{Number(order.totalAmount || 0).toLocaleString()}
                  </p>
                  <span className="text-xs capitalize text-[#806B59]">
                    {order.paymentStatus || order.status || "Pending"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#E8DED2] bg-[#FFFDF9] p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Recently Accessed Downloads</h2>
            <p className="mt-1 text-sm text-[#A18B78]">
              Your purchased digital products
            </p>
          </div>
        </div>
        <div className="py-8 text-center">
          <span className="text-3xl">↓</span>
          <p className="mt-3 text-sm font-medium">
            Download activity will appear here.
          </p>
          <p className="mt-1 text-xs text-[#A18B78]">
            Download history tracking needs to be connected to the
            product download endpoint.
          </p>
        </div>
      </section>
    </div>
  );
}
