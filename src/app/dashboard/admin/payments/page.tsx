"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

interface AdminPayment {
  _id: string;
  orderId: string;
  transactionId: string;
  stripePaymentIntentId: string;
  stripeSessionId: string;
  buyer: {
    id: string;
    name: string;
    email: string;
  };
  paymentGateway: string;
  amount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  validationDate: string | null;
  createdAt: string;
}

interface PaymentResponse {
  success: boolean;
  data: AdminPayment[];
  total: number;
  gateways: string[];
  summary: {
    total: number;
    paid: number;
    pending: number;
    failed: number;
    refunded: number;
    verifiedAmount: number;
  };
  message?: string;
}

const statusStyles: Record<PaymentStatus, string> = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-purple-100 text-purple-800",
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [gateways, setGateways] = useState<string[]>([]);
  const [summary, setSummary] = useState<PaymentResponse["summary"]>({
    total: 0,
    paid: 0,
    pending: 0,
    failed: 0,
    refunded: 0,
    verifiedAmount: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [gateway, setGateway] = useState("all");
  const [selected, setSelected] = useState<AdminPayment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (search.trim()) params.set("search", search.trim());
      if (status !== "all") params.set("status", status);
      if (gateway !== "all") params.set("gateway", gateway);

      const response = await fetch(
        `${API_URL}/api/admin/payments?${params.toString()}`,
        { credentials: "include" }
      );

      const result: PaymentResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load payments.");
      }

      setPayments(result.data || []);
      setGateways(result.gateways || []);
      setSummary(result.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search, status, gateway]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchPayments();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchPayments]);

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
          <h1 className="mt-1 text-3xl font-bold">Payment Management</h1>
          <p className="mt-2 text-sm text-[#806B5B]">
            Review payment transactions and verified payment records.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {[
            ["Total Records", summary.total],
            ["Paid", summary.paid],
            ["Pending", summary.pending],
            ["Failed", summary.failed],
            ["Refunded", summary.refunded],
            ["Verified Revenue", money(summary.verifiedAmount)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-[#E8DCCF] bg-white p-4">
              <p className="text-sm text-[#806B5B]">{label}</p>
              <p className="mt-2 text-xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <div className="mb-5 grid gap-3 rounded-2xl border border-[#E8DCCF] bg-white p-4 md:grid-cols-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search transaction, order ID or buyer email..."
            className="rounded-xl border border-[#DCCBB8] px-4 py-3 outline-none focus:border-[#80583F]"
          />

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-xl border border-[#DCCBB8] px-4 py-3"
          >
            <option value="all">All payment statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <select
            value={gateway}
            onChange={(event) => setGateway(event.target.value)}
            className="rounded-xl border border-[#DCCBB8] px-4 py-3"
          >
            <option value="all">All gateways</option>
            {gateways.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#E8DCCF] bg-white">
          {loading ? (
            <div className="p-10 text-center text-[#806B5B]">Loading payments...</div>
          ) : payments.length === 0 ? (
            <div className="p-10 text-center text-[#806B5B]">No payment records found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-[#EFE7DC] text-[#5D4433]">
                  <tr>
                    <th className="px-5 py-4">Transaction ID</th>
                    <th className="px-5 py-4">Order ID</th>
                    <th className="px-5 py-4">Buyer</th>
                    <th className="px-5 py-4">Gateway</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Payment Status</th>
                    <th className="px-5 py-4">Validation Date</th>
                    <th className="px-5 py-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E7DE]">
                  {payments.map((payment) => (
                    <tr key={payment._id}>
                      <td className="max-w-48 px-5 py-4">
                        <p className="break-all font-mono text-xs">
                          {payment.transactionId}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs">
                        {payment.orderId.slice(-10)}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold">{payment.buyer.name}</p>
                        <p className="text-xs text-[#806B5B]">{payment.buyer.email}</p>
                      </td>
                      <td className="px-5 py-4">{payment.paymentGateway}</td>
                      <td className="px-5 py-4 font-semibold">
                        {money(payment.amount, payment.currency)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[payment.paymentStatus]}`}>
                          {payment.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {payment.validationDate
                          ? new Date(payment.validationDate).toLocaleString()
                          : "Not verified"}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelected(payment)}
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
          Showing up to 500 matching payment records, newest first.
        </p>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-[#80583F]">Payment details</p>
                <h2 className="text-xl font-bold">Transaction information</h2>
              </div>
              <button onClick={() => setSelected(null)} className="text-2xl">×</button>
            </div>

            <div className="space-y-4">
              {[
                ["Transaction ID", selected.transactionId],
                ["Order ID", selected.orderId],
                ["Buyer", selected.buyer.name],
                ["Buyer email", selected.buyer.email],
                ["Gateway", selected.paymentGateway],
                ["Amount", money(selected.amount, selected.currency)],
                ["Payment status", selected.paymentStatus],
                [
                  "Validation date",
                  selected.validationDate
                    ? new Date(selected.validationDate).toLocaleString()
                    : "Not verified",
                ],
                ["Stripe Payment Intent", selected.stripePaymentIntentId || "Not available"],
                ["Stripe Checkout Session", selected.stripeSessionId || "Not available"],
              ].map(([label, value]) => (
                <div key={label} className="grid gap-1 border-b border-[#F0E7DE] pb-3 sm:grid-cols-[190px_1fr]">
                  <p className="text-sm text-[#806B5B]">{label}</p>
                  <p className="break-all text-sm font-medium">{value}</p>
                </div>
              ))}
            </div>

            <p className="mt-5 rounded-xl bg-[#F8F5F0] p-3 text-xs text-[#806B5B]">
              Payment records are read-only. This page does not expose card details,
              secret keys or payment credentials.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}