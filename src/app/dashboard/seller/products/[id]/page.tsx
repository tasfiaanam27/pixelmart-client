"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface SellerProduct {
  _id: string;
  name: string;
  shortDescription?: string;
  description: string;
  category: string;
  tags: string[];
  software: string[];
  assetType?: string;
  thumbnail: string;
  images: string[];
  price: number;
  discountPrice?: number;
  status: string;
  rejectionReason?: string;
  digitalFileName?: string;
  digitalFileSize?: number;
  digitalFileType?: string;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

const money = (value: number) => `$${Number(value || 0).toFixed(2)}`;

export default function SellerProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<SellerProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/seller/products/${params.id}`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load product.");
        }

        setProduct(result.data?.product ?? result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load product."
        );
      } finally {
        setLoading(false);
      }
    };

    if (API_URL && params.id) void loadProduct();
  }, [params.id]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E8DED2] bg-white p-10 text-center text-[#806F61]">
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="rounded-2xl border border-[#E8DED2] bg-white p-10 text-center">
        <p className="text-red-600">
          {error || "Product not found."}
        </p>
        <Link
          href="/dashboard/seller/products"
          className="mt-5 inline-block rounded-xl bg-[#38291F] px-5 py-3 text-sm font-semibold text-white"
        >
          Back to My Products
        </Link>
      </div>
    );
  }

  const statusStyles: Record<string, string> = {
    approved: "bg-green-100 text-green-700",
    pending: "bg-amber-100 text-amber-700",
    rejected: "bg-red-100 text-red-700",
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/seller/products"
            className="text-sm font-medium text-[#80583F] hover:underline"
          >
            ← Back to My Products
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-[#38291F] sm:text-3xl">
            Product Details
          </h1>
          <p className="mt-1 text-sm text-[#806F61]">
            View your product information and approval status.
          </p>
        </div>

        <Link
          href={`/dashboard/seller/products/${product._id}/edit`}
          className="rounded-xl bg-[#38291F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#594332]"
        >
          Edit Product
        </Link>
      </div>

      <div className="grid gap-7 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-[#E8DED2] bg-white">
            {product.thumbnail ? (
              <img
                src={product.thumbnail}
                alt={product.name}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center bg-[#EFE7DC] text-sm text-[#806F61]">
                No thumbnail available
              </div>
            )}
          </div>

          {product.images?.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {product.images.map((image, index) => (
                <img
                  key={`${image}-${index}`}
                  src={image}
                  alt={`${product.name} preview ${index + 1}`}
                  className="aspect-square w-full rounded-xl border border-[#E8DED2] object-cover"
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5 rounded-2xl border border-[#E8DED2] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium text-[#9A806B]">
              {product.category}
            </span>
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                statusStyles[product.status] ||
                "bg-[#EFE7DC] text-[#80583F]"
              }`}
            >
              {product.status}
            </span>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#38291F]">
              {product.name}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#806F61]">
              {product.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-3 border-y border-[#F0E9E1] py-5">
            {product.discountPrice !== undefined &&
            product.discountPrice < product.price ? (
              <>
                <span className="text-2xl font-bold text-[#38291F]">
                  {money(product.discountPrice)}
                </span>
                <span className="text-sm text-[#9A806B] line-through">
                  {money(product.price)}
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold text-[#38291F]">
                {money(product.price)}
              </span>
            )}
          </div>

          {product.status === "rejected" && product.rejectionReason && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-semibold text-red-700">
                Admin rejection reason
              </p>
              <p className="mt-1 text-sm text-red-600">
                {product.rejectionReason}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#F8F5F0] p-4">
              <p className="text-xs text-[#9A806B]">Total Sales</p>
              <p className="mt-1 text-xl font-bold text-[#38291F]">
                {product.totalSales || 0}
              </p>
            </div>
            <div className="rounded-xl bg-[#F8F5F0] p-4">
              <p className="text-xs text-[#9A806B]">Rating</p>
              <p className="mt-1 text-xl font-bold text-[#38291F]">
                ★ {Number(product.averageRating || 0).toFixed(1)}
                <span className="ml-1 text-xs font-normal text-[#806F61]">
                  ({product.reviewCount || 0})
                </span>
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-[#F0E9E1] pt-5 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-[#9A806B]">Digital file</span>
              <span className="max-w-[65%] break-all text-right font-medium text-[#38291F]">
                {product.digitalFileName || "Not available"}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#9A806B]">File type</span>
              <span className="text-right font-medium text-[#38291F]">
                {product.digitalFileType || "Not specified"}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#9A806B]">File size</span>
              <span className="text-right font-medium text-[#38291F]">
                {product.digitalFileSize
                  ? `${(product.digitalFileSize / (1024 * 1024)).toFixed(2)} MB`
                  : "Not specified"}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#9A806B]">Created</span>
              <span className="text-right font-medium text-[#38291F]">
                {new Date(product.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#9A806B]">Last updated</span>
              <span className="text-right font-medium text-[#38291F]">
                {new Date(product.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-[#E8DED2] bg-white p-6 sm:p-8">
        <h3 className="text-lg font-bold text-[#38291F]">
          Full Description
        </h3>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#665547]">
          {product.description}
        </p>

        {product.tags?.length > 0 && (
          <div className="mt-6">
            <h4 className="text-sm font-semibold text-[#38291F]">Tags</h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#EFE7DC] px-3 py-1.5 text-xs text-[#80583F]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {product.software?.length > 0 && (
          <div className="mt-6">
            <h4 className="text-sm font-semibold text-[#38291F]">
              Compatible Software
            </h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.software.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#E8DED2] px-3 py-1.5 text-xs text-[#665547]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}