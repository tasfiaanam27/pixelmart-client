"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ProductStatus = "pending" | "approved" | "rejected" | "archived";

interface AdminProduct {
  _id: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  thumbnail: string;
  images: string[];
  price: number;
  discountPrice?: number;
  status: ProductStatus;
  rejectionReason?: string;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  seller: {
    id: string;
    name: string;
    email: string;
  };
}

interface ProductResponse {
  success: boolean;
  data: AdminProduct[];
  total: number;
  categories: string[];
  summary: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    archived: number;
  };
  message?: string;
}

const statusStyle: Record<ProductStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  archived: "bg-stone-200 text-stone-700",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [summary, setSummary] = useState<ProductResponse["summary"]>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    archived: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<AdminProduct | null>(null);
  const [busyId, setBusyId] = useState("");

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status !== "all") params.set("status", status);
      if (category !== "all") params.set("category", category);

      const response = await fetch(
        `${API_URL}/api/admin/products?${params.toString()}`,
        { credentials: "include" }
      );

      const result: ProductResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load products.");
      }

      setProducts(result.data || []);
      setCategories(result.categories || []);
      setSummary(result.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search, status, category]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchProducts();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const performAction = async (
    productId: string,
    action: "approve" | "reject" | "archive" | "delete"
  ) => {
    let reason = "";

    if (action === "reject") {
      reason = window.prompt("Enter the reason for rejecting this product:")?.trim() || "";
      if (!reason) {
        window.alert("A rejection reason is required.");
        return;
      }
    }

    if (
      (action === "archive" || action === "delete") &&
      !window.confirm(
        action === "delete"
          ? "Permanently delete this product and its stored files?"
          : "Archive this product?"
      )
    ) {
      return;
    }

    try {
      setBusyId(productId);

      const method = action === "delete" ? "DELETE" : "PATCH";
      const body = action === "reject" ? { reason } : undefined;

      const response = await fetch(
        `${API_URL}/api/admin/products/${productId}/${action === "delete" ? "" : action}`,
        {
          method,
          credentials: "include",
          headers: body ? { "Content-Type": "application/json" } : undefined,
          body: body ? JSON.stringify(body) : undefined,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Action failed.");
      }

      if (selected?._id === productId) setSelected(null);
      await fetchProducts();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyId("");
    }
  };

  const money = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount || 0);

  return (
    <main className="min-h-screen bg-[#F8F5F0] p-4 text-[#38291F] sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7">
          <p className="text-sm font-medium text-[#80583F]">Administration</p>
          <h1 className="mt-1 text-3xl font-bold">Product Management</h1>
          <p className="mt-2 text-sm text-[#806B5B]">
            Review, approve, reject, archive and manage marketplace products.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            ["Total", summary.total],
            ["Pending", summary.pending],
            ["Approved", summary.approved],
            ["Rejected", summary.rejected],
            ["Archived", summary.archived],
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
            placeholder="Search product or seller..."
            className="rounded-xl border border-[#DCCBB8] px-4 py-3 outline-none focus:border-[#80583F]"
          />

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-xl border border-[#DCCBB8] px-4 py-3"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="archived">Archived</option>
          </select>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-xl border border-[#DCCBB8] px-4 py-3"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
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
            <div className="p-10 text-center text-[#806B5B]">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="p-10 text-center text-[#806B5B]">No products found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-[#EFE7DC] text-[#5D4433]">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Seller</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Submission Date</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E7DE]">
                  {products.map((product) => (
                    <tr key={product._id} className="align-top">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.thumbnail}
                            alt=""
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-semibold">{product.name}</p>
                            <p className="mt-1 text-xs text-[#806B5B]">
                              {product.totalSales} sales · {product.averageRating.toFixed(1)} ★
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium">{product.seller.name}</p>
                        <p className="text-xs text-[#806B5B]">{product.seller.email}</p>
                      </td>
                      <td className="px-5 py-4">{product.category}</td>
                      <td className="px-5 py-4">
                        {money(product.discountPrice ?? product.price)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[product.status]}`}>
                          {product.status}
                        </span>
                        {product.status === "rejected" && product.rejectionReason && (
                          <p className="mt-2 max-w-48 text-xs text-red-700">
                            {product.rejectionReason}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {new Date(product.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => setSelected(product)}
                            className="rounded-lg border border-[#DCCBB8] px-3 py-1.5 hover:bg-[#F8F5F0]"
                          >
                            View
                          </button>

                          {product.status !== "approved" && product.status !== "archived" && (
                            <button
                              disabled={busyId === product._id}
                              onClick={() => performAction(product._id, "approve")}
                              className="rounded-lg bg-green-700 px-3 py-1.5 text-white disabled:opacity-50"
                            >
                              Approve
                            </button>
                          )}

                          {product.status !== "rejected" && product.status !== "archived" && (
                            <button
                              disabled={busyId === product._id}
                              onClick={() => performAction(product._id, "reject")}
                              className="rounded-lg bg-red-700 px-3 py-1.5 text-white disabled:opacity-50"
                            >
                              Reject
                            </button>
                          )}

                          {product.status !== "archived" && (
                            <button
                              disabled={busyId === product._id}
                              onClick={() => performAction(product._id, "archive")}
                              className="rounded-lg bg-[#80583F] px-3 py-1.5 text-white disabled:opacity-50"
                            >
                              Archive
                            </button>
                          )}

                          <button
                            disabled={busyId === product._id}
                            onClick={() => performAction(product._id, "delete")}
                            className="rounded-lg border border-red-300 px-3 py-1.5 text-red-700 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Product Details</h2>
              <button onClick={() => setSelected(null)} className="text-2xl">×</button>
            </div>

            <img
              src={selected.thumbnail}
              alt={selected.name}
              className="mb-4 h-64 w-full rounded-xl object-cover"
            />

            {selected.images.length > 0 && (
              <div className="mb-4 grid grid-cols-3 gap-3">
                {selected.images.map((image, index) => (
                  <img key={index} src={image} alt="" className="h-28 w-full rounded-lg object-cover" />
                ))}
              </div>
            )}

            <h3 className="text-2xl font-bold">{selected.name}</h3>
            <p className="mt-1 text-sm text-[#806B5B]">
              {selected.category} · Seller: {selected.seller.name} ({selected.seller.email})
            </p>
            <p className="mt-4 whitespace-pre-wrap text-sm">{selected.description}</p>

            <div className="mt-5 grid gap-3 rounded-xl bg-[#F8F5F0] p-4 sm:grid-cols-3">
              <p>Price: <strong>{money(selected.price)}</strong></p>
              <p>Sales: <strong>{selected.totalSales}</strong></p>
              <p>Rating: <strong>{selected.averageRating.toFixed(1)} / 5</strong></p>
            </div>

            {selected.rejectionReason && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                Rejection reason: {selected.rejectionReason}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}