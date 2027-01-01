"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  DollarSign,
  Percent,
  RefreshCw,
  LoaderCircle,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Earning = {
  orderId: string;
  productId: string;
  productName: string;
  purchaseDate: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
};

type EarningsData = {
  totals: {
    totalUnitsSold: number;
    grossSales: number;
    commission: number;
    netEarnings: number;
  };
  history: Earning[];
};

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value || 0);

export default function SellerEarningsPage() {
  const [data, setData] = useState<EarningsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchEarnings = useCallback(async (refresh = false) => {
    try {
      refresh ? setRefreshing(true) : setLoading(true);

      const response = await fetch(
        `${API_URL}/api/seller/earnings`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load earnings.");
      }

      setData(result.data);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load earnings."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#80583F]" />
      </div>
    );
  }

  const totals = data?.totals;

  const cards = [
    {
      label: "Gross Sales",
      value: money(totals?.grossSales || 0),
      icon: DollarSign,
    },
    {
      label: "Platform Commission (10%)",
      value: money(totals?.commission || 0),
      icon: Percent,
    },
    {
      label: "Estimated Net Earnings (90%)",
      value: money(totals?.netEarnings || 0),
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#A17C60]">
            Seller workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#38291F] sm:text-3xl">
            Earnings
          </h1>
          <p className="mt-2 text-sm text-[#88786B]">
            Review your gross sales, platform commission, and estimated earnings.
          </p>
        </div>

        <button
          onClick={() => fetchEarnings(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E5D9CC] bg-white px-4 py-3 text-sm font-semibold text-[#634832] hover:bg-[#F8F5F0]"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E9DED2] bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#88786B]">{card.label}</p>
                <Icon size={20} className="text-[#A17C60]" />
              </div>
              <p className="mt-4 text-2xl font-bold text-[#38291F] sm:text-3xl">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#E9DED2] bg-[#F8F5F0] p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-white p-3">
            <TrendingUp className="text-[#80583F]" size={22} />
          </div>
          <div>
            <h2 className="font-bold text-[#38291F]">
              How your earnings are calculated
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#796858]">
              For every successfully paid product sale, PixelMart deducts
              a 10% platform commission. The remaining 90% is your
              estimated net earnings.
            </p>
            <p className="mt-2 text-xs text-[#9A8878]">
              These figures are earnings records, not bank payouts.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E9DED2] bg-white p-5">
        <h2 className="text-lg font-bold text-[#38291F]">
          Earnings History
        </h2>
        <p className="mt-1 text-sm text-[#88786B]">
          Your earnings from verified paid orders.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead>
              <tr className="border-b border-[#EFE7DC] text-xs uppercase tracking-wider text-[#9A8878]">
                <th className="px-3 py-4">Date</th>
                <th className="px-3 py-4">Order ID</th>
                <th className="px-3 py-4">Product</th>
                <th className="px-3 py-4">Gross</th>
                <th className="px-3 py-4">Commission</th>
                <th className="px-3 py-4">Net Earnings</th>
              </tr>
            </thead>

            <tbody>
              {(data?.history || []).map((item, index) => (
                <tr
                  key={`${item.orderId}-${item.productId}-${index}`}
                  className="border-b border-[#F2EBE3] last:border-0"
                >
                  <td className="px-3 py-4 text-sm text-[#88786B]">
                    {new Date(item.purchaseDate).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-4 text-sm text-[#634832]">
                    #{item.orderId.slice(-8)}
                  </td>
                  <td className="px-3 py-4 text-sm font-medium text-[#38291F]">
                    {item.productName}
                  </td>
                  <td className="px-3 py-4 text-sm text-[#634832]">
                    {money(item.grossSale)}
                  </td>
                  <td className="px-3 py-4 text-sm text-red-600">
                    -{money(item.commission)}
                  </td>
                  <td className="px-3 py-4 text-sm font-bold text-green-700">
                    {money(item.netEarnings)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {(data?.history || []).length === 0 && (
            <div className="py-16 text-center">
              <Wallet className="mx-auto h-10 w-10 text-[#C6B4A2]" />
              <h3 className="mt-3 font-semibold text-[#38291F]">
                No earnings recorded
              </h3>
              <p className="mt-1 text-sm text-[#9A8878]">
                Your earnings history will appear after successful sales.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}