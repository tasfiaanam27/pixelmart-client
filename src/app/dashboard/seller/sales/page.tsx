"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShoppingBag,
  RefreshCw,
  LoaderCircle,
  DollarSign,
  Package,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Sale = {
  orderId: string;
  productId: string;
  productName: string;
  thumbnail: string;
  purchaseDate: string;
  quantity: number;
  unitPrice: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
};

type FinancialData = {
  totals: {
    totalUnitsSold: number;
    grossSales: number;
    commission: number;
    netEarnings: number;
  };
  sales: Sale[];
};

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value || 0);

export default function SellerSalesPage() {
  const [data, setData] = useState<FinancialData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSales = useCallback(async (refresh = false) => {
    try {
      refresh ? setRefreshing(true) : setLoading(true);

      const response = await fetch(
        `${API_URL}/api/seller/sales`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load sales.");
      }

      setData(result.data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to load sales."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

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
      label: "Total Units Sold",
      value: String(totals?.totalUnitsSold || 0),
      icon: Package,
    },
    {
      label: "Gross Sales",
      value: money(totals?.grossSales || 0),
      icon: DollarSign,
    },
    {
      label: "Platform Commission",
      value: money(totals?.commission || 0),
      icon: ShoppingBag,
    },
    {
      label: "Your Earnings",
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
            Sales
          </h1>
          <p className="mt-2 text-sm text-[#88786B]">
            Track purchases of your products and your earnings from each sale.
          </p>
        </div>

        <button
          onClick={() => fetchSales(true)}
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E9DED2] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#88786B]">{card.label}</p>
                <Icon size={19} className="text-[#A17C60]" />
              </div>
              <p className="mt-3 text-2xl font-bold text-[#38291F]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#E9DED2] bg-white p-5">
        <h2 className="text-lg font-bold text-[#38291F]">
          Sales History
        </h2>
        <p className="mt-1 text-sm text-[#88786B]">
          Only successfully paid orders are included.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead>
              <tr className="border-b border-[#EFE7DC] text-xs uppercase tracking-wider text-[#9A8878]">
                <th className="px-3 py-4">Order ID</th>
                <th className="px-3 py-4">Product</th>
                <th className="px-3 py-4">Purchase Date</th>
                <th className="px-3 py-4">Quantity</th>
                <th className="px-3 py-4">Gross Sale</th>
                <th className="px-3 py-4">Commission</th>
                <th className="px-3 py-4">Net Earnings</th>
              </tr>
            </thead>

            <tbody>
              {(data?.sales || []).map((sale, index) => (
                <tr
                  key={`${sale.orderId}-${sale.productId}-${index}`}
                  className="border-b border-[#F2EBE3] last:border-0"
                >
                  <td className="px-3 py-4 text-sm font-medium text-[#634832]">
                    #{sale.orderId.slice(-8)}
                  </td>

                  <td className="px-3 py-4">
                    <div className="flex items-center gap-3">
                      {sale.thumbnail ? (
                        <img
                          src={sale.thumbnail}
                          alt={sale.productName}
                          className="h-10 w-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-12 items-center justify-center rounded-lg bg-[#F3EAE0]">
                          <Package size={17} className="text-[#80583F]" />
                        </div>
                      )}
                      <span className="max-w-[180px] truncate text-sm font-semibold text-[#38291F]">
                        {sale.productName}
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-4 text-sm text-[#88786B]">
                    {new Date(sale.purchaseDate).toLocaleDateString()}
                  </td>

                  <td className="px-3 py-4 text-sm text-[#634832]">
                    {sale.quantity}
                  </td>

                  <td className="px-3 py-4 text-sm font-medium text-[#634832]">
                    {money(sale.grossSale)}
                  </td>

                  <td className="px-3 py-4 text-sm text-red-600">
                    -{money(sale.commission)}
                  </td>

                  <td className="px-3 py-4 text-sm font-bold text-green-700">
                    {money(sale.netEarnings)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {(data?.sales || []).length === 0 && (
            <div className="py-16 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#C6B4A2]" />
              <h3 className="mt-3 font-semibold text-[#38291F]">
                No sales yet
              </h3>
              <p className="mt-1 text-sm text-[#9A8878]">
                Your completed product sales will appear here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}