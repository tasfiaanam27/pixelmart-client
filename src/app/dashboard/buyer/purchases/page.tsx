"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Order = {
  _id: string;
  createdAt?: string;
  totalAmount?: number;
  paymentStatus?: string;
  orderStatus?: string;
  status?: string;
  transactionId?: string;
  stripeSessionId?: string;
  items?: {
    name?: string;
    quantity?: number;
    unitPrice?: number;
    thumbnail?: string;
  }[];
};

export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await fetch(`${API_URL}/api/orders/my`, {
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to load purchases.");
        }

        setOrders(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm text-[#A18B78]">BUYER ACCOUNT</p>
        <h1 className="mt-2 text-3xl font-bold">My Purchases</h1>
        <p className="mt-2 text-sm text-[#806B59]">
          View your orders, purchased products, and payment information.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#E8DED2] bg-[#FFFDF9]">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#806B59]">
            Loading purchases...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-lg font-semibold">No purchases found</p>
            <p className="mt-2 text-sm text-[#A18B78]">
              Your completed and pending orders will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#F3ECE4] text-xs uppercase tracking-wide text-[#806B59]">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Purchase Date</th>
                  <th className="px-5 py-4">Products</th>
                  <th className="px-5 py-4">Total Amount</th>
                  <th className="px-5 py-4">Payment Status</th>
                  <th className="px-5 py-4">Order Status</th>
                  <th className="px-5 py-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE5DC]">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-[#FCF9F5]">
                    <td className="px-5 py-4 font-semibold">
                      #{order._id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-5 py-4 text-[#806B59]">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-5 py-4">
                      {order.items?.length || 0} product(s)
                    </td>
                    <td className="px-5 py-4 font-semibold">
                      ৳{Number(order.totalAmount || 0).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 capitalize">
                      {order.paymentStatus || "Pending"}
                    </td>
                    <td className="px-5 py-4 capitalize">
                      {order.orderStatus || order.status || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelected(order)}
                        className="font-semibold text-[#80583F] hover:underline"
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-[#FFFDF9] p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Order Details</h2>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg px-3 py-2 hover:bg-[#F2EBE3]"
                aria-label="Close details"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-sm text-[#806B59]">
              Order #{selected._id}
            </p>

            <div className="mt-6 space-y-3">
              {(selected.items || []).map((item, index) => (
                <div
                  key={`${item.name}-${index}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#F7F1EA] p-4"
                >
                  <div>
                    <p className="font-semibold">{item.name || "Product"}</p>
                    <p className="mt-1 text-xs text-[#806B59]">
                      Quantity: {item.quantity || 1}
                    </p>
                  </div>
                  <p className="font-semibold">
                    ৳{(
                      Number(item.unitPrice || 0) *
                      Number(item.quantity || 1)
                    ).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-[#E8DED2] pt-4 text-sm">
              <p className="flex justify-between">
                <span className="text-[#806B59]">Total amount</span>
                <strong>
                  ৳{Number(selected.totalAmount || 0).toLocaleString()}
                </strong>
              </p>
              <p className="flex justify-between">
                <span className="text-[#806B59]">Payment status</span>
                <strong className="capitalize">
                  {selected.paymentStatus || "Pending"}
                </strong>
              </p>
              <p className="flex justify-between">
                <span className="text-[#806B59]">Transaction ID</span>
                <strong className="max-w-[65%] break-all text-right">
                  {selected.transactionId || "Not available"}
                </strong>
              </p>
              <p className="flex justify-between">
                <span className="text-[#806B59]">Stripe session</span>
                <strong className="max-w-[65%] break-all text-right">
                  {selected.stripeSessionId || "Not available"}
                </strong>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
