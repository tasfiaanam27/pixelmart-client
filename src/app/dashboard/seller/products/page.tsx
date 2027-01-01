"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  Plus,
  RefreshCw,
  Trash2,
  Eye,
  Search,
  LoaderCircle,
  AlertCircle,
  Star,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Product = {
  _id: string;
  name: string;
  category: string;
  thumbnail: string;
  price: number;
  discountPrice?: number;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  createdAt: string;
};

const statusStyles: Record<string, string> = {
  approved: "bg-green-50 text-green-700",
  pending: "bg-amber-50 text-amber-700",
  rejected: "bg-red-50 text-red-700",
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price || 0);

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProducts = useCallback(async (refresh = false) => {
    try {
      refresh ? setRefreshing(true) : setLoading(true);

      const response = await fetch(
        `${API_URL}/api/seller/products`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load products."
        );
      }

      setProducts(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load products."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${product.name}"? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product._id);

      const response = await fetch(
        `${API_URL}/api/seller/products/${product._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to delete product."
        );
      }

      setProducts((current) =>
        current.filter((item) => item._id !== product._id)
      );

      toast.success("Product deleted successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.category.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      product.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#80583F]" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#A17C60]">
            Seller workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#38291F] sm:text-3xl">
            My Products
          </h1>
          <p className="mt-2 text-sm text-[#88786B]">
            Manage your digital products and track their approval status.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => fetchProducts(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5D9CC] bg-white px-4 py-3 text-sm font-semibold text-[#634832] hover:bg-[#F8F5F0]"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            href="/dashboard/seller/products/add"
            className="inline-flex items-center gap-2 rounded-xl bg-[#80583F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#68452F]"
          >
            <Plus size={17} />
            Add Product
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Products",
            value: products.length,
            icon: Package,
          },
          {
            label: "Approved",
            value: products.filter((p) => p.status === "approved").length,
            icon: ShoppingBag,
          },
          {
            label: "Pending",
            value: products.filter((p) => p.status === "pending").length,
            icon: AlertCircle,
          },
          {
            label: "Rejected",
            value: products.filter((p) => p.status === "rejected").length,
            icon: AlertCircle,
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E9DED2] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#88786B]">
                  {stat.label}
                </p>
                <Icon size={19} className="text-[#A17C60]" />
              </div>
              <p className="mt-3 text-3xl font-bold text-[#38291F]">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#E9DED2] bg-white p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A18D7B]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products or categories..."
              className="w-full rounded-xl border border-[#E9DED2] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#80583F]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-[#E9DED2] bg-white px-4 py-3 text-sm text-[#634832] outline-none focus:border-[#80583F]"
          >
            <option value="all">All statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-[#EFE7DC] text-xs uppercase tracking-wider text-[#9A8878]">
                <th className="px-3 py-4">Product</th>
                <th className="px-3 py-4">Price</th>
                <th className="px-3 py-4">Sales</th>
                <th className="px-3 py-4">Rating</th>
                <th className="px-3 py-4">Status</th>
                <th className="px-3 py-4">Created</th>
                <th className="px-3 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr
                  key={product._id}
                  className="border-b border-[#F2EBE3] last:border-0"
                >
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-3">
                      {product.thumbnail ? (
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          className="h-12 w-14 rounded-lg border border-[#EFE7DC] object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-14 items-center justify-center rounded-lg bg-[#F3EAE0]">
                          <Package size={20} className="text-[#80583F]" />
                        </div>
                      )}

                      <div>
                        <p className="max-w-[220px] truncate text-sm font-semibold text-[#38291F]">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-[#9A8878]">
                          {product.category}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-4 text-sm font-semibold text-[#634832]">
                    {formatPrice(product.discountPrice ?? product.price)}
                  </td>

                  <td className="px-3 py-4 text-sm text-[#634832]">
                    {product.totalSales || 0}
                  </td>

                  <td className="px-3 py-4">
                    <span className="inline-flex items-center gap-1 text-sm text-[#634832]">
                      <Star
                        size={14}
                        className="fill-[#D6A34A] text-[#D6A34A]"
                      />
                      {(product.averageRating || 0).toFixed(1)}
                      <span className="text-xs text-[#A18D7B]">
                        ({product.reviewCount || 0})
                      </span>
                    </span>
                  </td>

                  <td className="px-3 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                        statusStyles[product.status] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {product.status}
                    </span>

                    {product.status === "rejected" &&
                      product.rejectionReason && (
                        <p
                          title={product.rejectionReason}
                          className="mt-2 max-w-[180px] truncate text-xs text-red-600"
                        >
                          Reason: {product.rejectionReason}
                        </p>
                      )}
                  </td>

                  <td className="px-3 py-4 text-sm text-[#88786B]">
                    {new Date(product.createdAt).toLocaleDateString()}
                  </td>

                  <td className="px-3 py-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/dashboard/seller/products/${product._id}`}
                        title="View product"
                        className="rounded-lg border border-[#E9DED2] p-2 text-[#80583F] hover:bg-[#F8F5F0]"
                      >
                        <Eye size={16} />
                      </Link>

                      <button
                        onClick={() => handleDelete(product)}
                        disabled={deletingId === product._id}
                        title="Delete product"
                        className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        {deletingId === product._id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredProducts.length === 0 && (
            <div className="py-16 text-center">
              <Package className="mx-auto h-10 w-10 text-[#C6B4A2]" />
              <h3 className="mt-3 font-semibold text-[#38291F]">
                No products found
              </h3>
              <p className="mt-1 text-sm text-[#9A8878]">
                {products.length === 0
                  ? "You have not submitted any products yet."
                  : "Try changing your search or status filter."}
              </p>

              {products.length === 0 && (
                <Link
                  href="/dashboard/seller/products/add"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#80583F] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Plus size={16} />
                  Add your first product
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}