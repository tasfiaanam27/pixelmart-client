"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  Store,
  Package,
  ShoppingCart,
  Wallet,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface DashboardData {
  users: {
    total: number;
    sellers: number;
    buyers: number;
  };
  products: {
    total: number;
    pending: number;
  };
  orders: {
    total: number;
    paid: number;
  };
  revenue: {
    verifiedGross: number;
    currency: string;
  };
  pendingSellerApplications: number;
  monthlySalesStatistics: {
    month: string;
    orders: number;
    revenue: number;
  }[];
  monthlyRegistrationStatistics: {
    month: string;
    registrations: number;
  }[];
  categoryDistribution: {
    category: string;
    count: number;
  }[];
}

const money = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);

function BarChart({
  title,
  data,
  valueKey,
  labelKey,
  formatValue,
}: {
  title: string;
  data: Record<string, string | number>[];
  valueKey: string;
  labelKey: string;
  formatValue?: (value: number) => string;
}) {
  const max = Math.max(
    1,
    ...data.map((item) => Number(item[valueKey]) || 0)
  );

  return (
    <section className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-6 text-lg font-bold text-[#38291F]">{title}</h2>

      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#9A8878]">
          No statistics available yet.
        </p>
      ) : (
        <div className="flex h-52 items-end gap-3 sm:gap-5">
          {data.map((item, index) => {
            const value = Number(item[valueKey]) || 0;
            const height = (value / max) * 100;

            return (
              <div
                key={`${String(item[labelKey])}-${index}`}
                className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="max-w-full truncate text-[10px] font-semibold text-[#806B5A] sm:text-xs">
                  {formatValue ? formatValue(value) : value}
                </span>

                <div className="flex h-36 w-full items-end overflow-hidden rounded-t-lg bg-[#F5EFE8]">
                  <div
                    className="w-full rounded-t-lg bg-[#80583F] transition-all"
                    style={{ height: `${Math.max(value > 0 ? 3 : 0, height)}%` }}
                  />
                </div>

                <span className="text-center text-[10px] text-[#806B5A] sm:text-xs">
                  {String(item[labelKey])}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOverview = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/api/admin/overview`, {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load Admin dashboard."
        );
      }

      setData(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#DCCBB8] border-t-[#80583F]" />
          <p className="mt-4 text-sm text-[#80583F]">
            Loading Admin overview...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <p className="text-sm text-red-700">
          {error || "Dashboard data is unavailable."}
        </p>
        <button
          onClick={() => {
            setLoading(true);
            fetchOverview();
          }}
          className="mt-4 rounded-lg bg-[#80583F] px-4 py-2 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  const stats = [
    {
      label: "Total Users",
      value: data.users.total,
      detail: `${data.users.buyers} Buyers`,
      icon: Users,
    },
    {
      label: "Total Sellers",
      value: data.users.sellers,
      detail: `${data.pendingSellerApplications} applications pending`,
      icon: Store,
    },
    {
      label: "Total Products",
      value: data.products.total,
      detail: `${data.products.pending} awaiting approval`,
      icon: Package,
    },
    {
      label: "Total Orders",
      value: data.orders.total,
      detail: `${data.orders.paid} verified paid orders`,
      icon: ShoppingCart,
    },
    {
      label: "Verified Gross Revenue",
      value: money(data.revenue.verifiedGross),
      detail: "Paid orders only",
      icon: Wallet,
    },
  ];

  const categoryTotal = data.categoryDistribution.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <main className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B88962]">
            PixelMart Administration
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#38291F]">
            Dashboard Overview
          </h1>
          <p className="mt-2 text-sm text-[#806B5A]">
            Monitor marketplace performance and activity.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchOverview();
          }}
          className="flex items-center gap-2 rounded-xl border border-[#DCCBB8] bg-white px-4 py-2.5 text-sm font-semibold text-[#80583F] hover:bg-[#F2EBE3]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <section
              key={stat.label}
              className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#806B5A]">
                  {stat.label}
                </p>
                <div className="rounded-xl bg-[#F2EBE3] p-3">
                  <Icon size={20} className="text-[#80583F]" />
                </div>
              </div>

              <p className="mt-4 break-words text-2xl font-bold text-[#38291F]">
                {stat.value}
              </p>

              <p className="mt-2 text-xs text-[#9A8878]">
                {stat.detail}
              </p>
            </section>
          );
        })}
      </div>

      <div className="mb-7 grid gap-5 xl:grid-cols-2">
        <BarChart
          title="Monthly Sales & Revenue"
          data={data.monthlySalesStatistics}
          valueKey="revenue"
          labelKey="month"
          formatValue={money}
        />

        <BarChart
          title="Monthly User Registrations"
          data={data.monthlyRegistrationStatistics}
          valueKey="registrations"
          labelKey="month"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#38291F]">
              Product Category Distribution
            </h2>
            <TrendingUp size={19} className="text-[#B88962]" />
          </div>

          {data.categoryDistribution.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#9A8878]">
              No product categories available yet.
            </p>
          ) : (
            <div className="space-y-5">
              {data.categoryDistribution.map((item) => {
                const percentage =
                  categoryTotal > 0
                    ? (item.count / categoryTotal) * 100
                    : 0;

                return (
                  <div key={item.category}>
                    <div className="mb-2 flex justify-between gap-3 text-sm">
                      <span className="font-medium text-[#5F4A3A]">
                        {item.category}
                      </span>
                      <span className="text-[#806B5A]">
                        {item.count} ({percentage.toFixed(1)}%)
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-[#F2EBE3]">
                      <div
                        className="h-full rounded-full bg-[#80583F]"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-bold text-[#38291F]">
            Marketplace Summary
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0E9E1] pb-4">
              <span className="text-sm text-[#806B5A]">
                Buyers
              </span>
              <span className="font-bold text-[#38291F]">
                {data.users.buyers}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-[#F0E9E1] pb-4">
              <span className="text-sm text-[#806B5A]">
                Sellers
              </span>
              <span className="font-bold text-[#38291F]">
                {data.users.sellers}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-[#F0E9E1] pb-4">
              <span className="text-sm text-[#806B5A]">
                Pending Product Approvals
              </span>
              <span className="font-bold text-amber-700">
                {data.products.pending}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-[#F0E9E1] pb-4">
              <span className="text-sm text-[#806B5A]">
                Pending Seller Applications
              </span>
              <span className="font-bold text-amber-700">
                {data.pendingSellerApplications}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-[#806B5A]">
                Verified Gross Revenue
              </span>
              <span className="font-bold text-[#38291F]">
                {money(data.revenue.verifiedGross)}
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}