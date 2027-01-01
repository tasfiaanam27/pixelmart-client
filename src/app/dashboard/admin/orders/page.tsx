"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
type OrderStatus = "pending" | "processing" | "completed" | "cancelled";

interface OrderItem {
  productId: string;
  sellerId: string;
  name: string;
  thumbnail: string;
  quantity: number;
  unitPrice: number;
  originalPrice: number;
  discount: number;
}

interface AdminOrder {
  _id: string;
  buyerId: string;
  buyer: {
    id: string;
    name: string;
    email: string;
  };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  currency: string;
  paymentGateway: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface OrderResponse {
  success: boolean;
  data: AdminOrder[];
  total: number;
  summary: {
    total: number;
    paid: number;
    pendingPayment: number;
    failed: number;
    refunded: number;
    completed: number;
    processing: number;
    cancelled: number;
    pendingOrder: number;
  };
  message?: string;
}

const paymentStyles: Record<PaymentStatus, string> = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-purple-100 text-purple-800",
};

const orderStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  processing: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [summary, setSummary] = useState<OrderResponse["summary"]>({
    total: 0,
    paid: 0,
    pendingPayment: 0,
    failed: 0,
    refunded: 0,
    completed: 0,
    processing: 0,
    cancelled: 0,
    pendingOrder: 0,
  });

  const [search, setSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [orderStatus, setOrderStatus] = useState("all");
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (search.trim()) params.set("search", search.trim());
      if (paymentStatus !== "all") {
        params.set("paymentStatus", paymentStatus);
      }
      if (orderStatus !== "all") {
        params.set("orderStatus", orderStatus);
      }

      const response = await fetch(
        `${API_URL}/api/admin/orders?${params.toString()}`,
        { credentials: "include" }
      );

      const result: OrderResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load orders.");
      }

      setOrders(result.data || []);
      setSummary(result.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search, paymentStatus, orderStatus]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchOrders();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchOrders]);

  const money = (amount: number, currency = "usd") =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount || 0);

  return (
    <main className="min-h-screen bg-[#F8F5F0] p-4 text-[#38291F] sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7">
          <p className="text-sm font-medium text-[#80583F]">Administration</p>
          <h1 className="mt-1 text-3xl font-bold">Order Management</h1>
          <p className="mt-2 text-sm text-[#806B5B]">
            View marketplace orders and their verified payment information.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            ["All Orders", summary.total],
            ["Paid", summary.paid],
            ["Pending Payment", summary.pendingPayment],
            ["Failed", summary.failed],
            ["Refunded", summary.refunded],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-[#E8DCCF] bg-white p-4">
              <p className="text-sm text-[#806B5B]">{label}</p>
              <p className="mt-2 text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <div className="mb-5 grid gap-3 rounded-2xl border border-[#E8DCCF] bg-white p-4 md:grid-cols-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order ID, Stripe ID or buyer email..."
            className="rounded-xl border border-[#DCCBB8] px-4 py-3 outline-none focus:border-[#80583F]"
          />

          <select
            value={paymentStatus}
            onChange={(event) => setPaymentStatus(event.target.value)}
            className="rounded-xl border border-[#DCCBB8] px-4 py-3"
          >
            <option value="all">All payment statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <select
            value={orderStatus}
            onChange={(event) => setOrderStatus(event.target.value)}
            className="rounded-xl border border-[#DCCBB8] px-4 py-3"
          >
            <option value="all">All order statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#E8DCCF] bg-white">
          {loading ? (
            <div className="p-10 text-center text-[#806B5B]">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="p-10 text-center text-[#806B5B]">No orders found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-[#EFE7DC] text-[#5D4433]">
                  <tr>
                    <th className="px-5 py-4">Order ID</th>
                    <th className="px-5 py-4">Buyer</th>
                    <th className="px-5 py-4">Products</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Order Status</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E7DE]">
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs">
                          {order._id.slice(-10)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold">{order.buyer.name}</p>
                        <p className="text-xs text-[#806B5B]">{order.buyer.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p>{order.items.length} product(s)</p>
                        <p className="text-xs text-[#806B5B]">
                          {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)
                        </p>
                      </td>
                      <td className="px-5 py-4 font-semibold">
                        {money(order.totalAmount, order.currency)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStyles[order.paymentStatus]}`}>
                          {order.paymentStatus}
                        </span>
                        <p className="mt-2 text-xs text-[#806B5B]">
                          {order.paymentGateway}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${orderStyles[order.orderStatus]}`}>
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelected(order)}
                          className="rounded-lg border border-[#DCCBB8] px-3 py-2 hover:bg-[#F8F5F0]"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="mt-3 text-xs text-[#806B5B]">
          Showing up to 500 matching orders, sorted newest first.
        </p>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-[#80583F]">Order details</p>
                <h2 className="text-xl font-bold">
                  #{selected._id}
                </h2>
              </div>
              <button onClick={() => setSelected(null)} className="text-2xl">×</button>
            </div>

            <div className="grid gap-3 rounded-xl bg-[#F8F5F0] p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#806B5B]">Buyer</p>
                <p className="font-semibold">{selected.buyer.name}</p>
                <p className="text-sm">{selected.buyer.email}</p>
              </div>
              <div>
                <p className="text-xs text-[#806B5B]">Order date</p>
                <p className="font-semibold">
                  {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#806B5B]">Payment status</p>
                <p className="font-semibold">{selected.paymentStatus}</p>
              </div>
              <div>
                <p className="text-xs text-[#806B5B]">Order status</p>
                <p className="font-semibold">{selected.orderStatus}</p>
              </div>
              <div>
                <p className="text-xs text-[#806B5B]">Gateway</p>
                <p className="font-semibold">{selected.paymentGateway}</p>
              </div>
              <div>
                <p className="text-xs text-[#806B5B]">Paid at</p>
                <p className="font-semibold">
                  {selected.paidAt
                    ? new Date(selected.paidAt).toLocaleString()
                    : "Not paid"}
                </p>
              </div>
            </div>

            <h3 className="mb-3 mt-6 font-bold">Purchased products</h3>

            <div className="space-y-3">
              {selected.items.map((item, index) => (
                <div key={`${item.productId}-${index}`} className="flex items-center gap-3 rounded-xl border border-[#E8DCCF] p-3">
                  {item.thumbnail && (
                    <img
                      src={item.thumbnail}
                      alt=""
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-xs text-[#806B5B]">
                      Quantity: {item.quantity} · Unit price: {money(item.unitPrice, selected.currency)}
                    </p>
                  </div>
                  <p className="font-semibold">
                    {money(item.unitPrice * item.quantity, selected.currency)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-[#E8DCCF] pt-4 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{money(selected.subtotal, selected.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount</span>
                <span>-{money(selected.discount, selected.currency)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{money(selected.totalAmount, selected.currency)}</span>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-[#F8F5F0] p-4 text-xs">
              <p className="font-semibold">Payment references</p>
              <p className="mt-2 break-all">
                Stripe Checkout Session: {selected.stripeSessionId || "Not available"}
              </p>
              <p className="mt-2 break-all">
                Stripe Payment Intent: {selected.stripePaymentIntentId || "Not available"}
              </p>
            </div>

            <p className="mt-4 text-xs text-[#806B5B]">
              Payment and order records are read-only in this admin section.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}