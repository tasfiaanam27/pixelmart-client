"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface PublicProduct {
  _id: string;
  name: string;
  shortDescription?: string;
  category: string;
  thumbnail: string;
  price: number;
  discountPrice?: number;
  averageRating: number;
  reviewCount: number;
}

interface PublicSeller {
  id: string;
  name: string;
  image: string;
  bio: string;
  phone: string;
}

export default function PublicSellerProfilePage() {
  const params = useParams<{ sellerId: string }>();

  const [seller, setSeller] = useState<PublicSeller | null>(null);
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPublicProfile = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/sellers/${params.sellerId}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Seller profile not found.");
        }

        setSeller(result.data.seller);
        setProducts(result.data.products);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load seller profile."
        );
      } finally {
        setLoading(false);
      }
    };

    if (API_URL && params.sellerId) {
      void loadPublicProfile();
    } else {
      setError("API URL is not configured.");
      setLoading(false);
    }
  }, [params.sellerId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F8F5F0] px-5 py-20 text-center text-[#806F61]">
        Loading seller profile...
      </main>
    );
  }

  if (error || !seller) {
    return (
      <main className="min-h-screen bg-[#F8F5F0] px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#38291F]">
          Seller profile unavailable
        </h1>
        <p className="mt-3 text-sm text-[#806F61]">
          {error || "This seller could not be found."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-[#38291F] px-6 py-3 text-sm font-semibold text-white"
        >
          Back to Home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F5F0]">
      <section className="border-b border-[#E8DED2] bg-[#EFE7DC]">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
            {seller.image ? (
              <img
                src={seller.image}
                alt={seller.name}
                className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#DCCBB8] text-3xl font-bold text-[#80583F]">
                {seller.name.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="flex-1">
              <p className="text-sm font-semibold uppercase tracking-wider text-[#80583F]">
                PixelMart Seller
              </p>
              <h1 className="mt-2 text-3xl font-bold text-[#38291F]">
                {seller.name}
              </h1>
              {seller.bio && (
                <p className="mt-3 max-w-2xl whitespace-pre-wrap text-sm leading-7 text-[#665547]">
                  {seller.bio}
                </p>
              )}
              {seller.phone && (
                <p className="mt-3 text-sm text-[#80583F]">
                  Contact: {seller.phone}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-[#38291F]">
              Products by {seller.name}
            </h2>
            <p className="mt-2 text-sm text-[#806F61]">
              Explore this seller's approved products.
            </p>
          </div>
          <span className="text-sm text-[#806F61]">
            {products.length} {products.length === 1 ? "product" : "products"}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-[#E8DED2] bg-white px-6 py-16 text-center">
            <h3 className="font-semibold text-[#38291F]">
              No products available yet
            </h3>
            <p className="mt-2 text-sm text-[#806F61]">
              This seller has not published any approved products.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article
                key={product._id}
                className="overflow-hidden rounded-2xl border border-[#E8DED2] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <Link href={`/products/${product._id}`}>
                  <div className="aspect-[4/3] bg-[#EFE7DC]">
                    {product.thumbnail ? (
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-[#9A806B]">
                        No image available
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#9A806B]">
                      {product.category}
                    </p>
                    <h3 className="mt-2 line-clamp-2 font-bold text-[#38291F]">
                      {product.name}
                    </h3>

                    {product.shortDescription && (
                      <p className="mt-2 line-clamp-2 text-sm text-[#806F61]">
                        {product.shortDescription}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div>
                        {product.discountPrice !== undefined &&
                        product.discountPrice < product.price ? (
                          <div>
                            <span className="font-bold text-[#38291F]">
                              ${product.discountPrice.toFixed(2)}
                            </span>
                            <span className="ml-2 text-xs text-[#9A806B] line-through">
                              ${product.price.toFixed(2)}
                            </span>
                          </div>
                        ) : (
                          <span className="font-bold text-[#38291F]">
                            ${product.price.toFixed(2)}
                          </span>
                        )}
                      </div>

                      <span className="text-xs text-[#80583F]">
                        ★ {Number(product.averageRating || 0).toFixed(1)} (
                        {product.reviewCount || 0})
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}