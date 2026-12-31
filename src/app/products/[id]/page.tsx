"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShoppingCart,
  Zap,
  Star,
  Download,
  Tag,
  File,
  CalendarDays,
  Package,
  Loader2,
  ImageIcon,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Seller {
  id: string;
  name: string;
  image?: string;
}

interface Product {
  _id: string;
  name: string;
  description: string;
  shortDescription?: string;
  category: string;
  assetType: string;
  thumbnail: string;
  images?: string[];
  price: number;
  discountPrice?: number;
  averageRating: number;
  reviewCount: number;
  totalSales: number;
  tags?: string[];
  fileSize?: string | number;
  updatedAt?: string;
  createdAt?: string;
  seller: Seller;
}

interface Review {
  _id?: string;
  id?: string;
  rating: number;
  comment: string;
  createdAt?: string;
  user?: {
    name?: string;
    image?: string;
  };
  reviewer?: {
    name?: string;
    image?: string;
  };
  verifiedPurchase?: boolean;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);

const formatDate = (date?: string) => {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Not available";
  }

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params.id;

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);

  const user = session?.user as
    | {
        id: string;
        role?: string;
      }
    | undefined;

  const loadProduct = useCallback(async () => {
    if (!productId) return;

    setLoading(true);
    setError("");

    try {
      const [productResponse, reviewResponse] = await Promise.all([
        fetch(`${API_URL}/api/products/${productId}`, {
          cache: "no-store",
        }),
        fetch(`${API_URL}/api/reviews/${productId}`, {
          cache: "no-store",
        }),
      ]);

      const productResult = await productResponse.json();

      if (!productResponse.ok || !productResult.success) {
        throw new Error(
          productResult.message || "Unable to load this product."
        );
      }

      const loadedProduct = productResult.data as Product;

      setProduct(loadedProduct);
      setSelectedImage(
        loadedProduct.thumbnail ||
          loadedProduct.images?.[0] ||
          ""
      );

      if (reviewResponse.ok) {
        const reviewResult = await reviewResponse.json();

        if (reviewResult.success) {
          const reviewData =
            reviewResult.data?.reviews ??
            reviewResult.data ??
            [];

          setReviews(
            Array.isArray(reviewData) ? reviewData : []
          );
        }
      }
    } catch (err) {
      console.error("Product details error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading this product."
      );
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const requireBuyerLogin = () => {
    if (!user) {
      router.push(
        `/login?callbackURL=${encodeURIComponent(
          `/products/${productId}`
        )}`
      );
      return false;
    }

    if (user.role !== "buyer") {
      setActionMessage(
        "Only Buyer accounts can purchase products."
      );
      return false;
    }

    return true;
  };

  const addToCart = () => {
    if (!product || !requireBuyerLogin()) return;

    setAddingToCart(true);
    setActionMessage("");

    try {
      const existingCart = JSON.parse(
        localStorage.getItem("pixelmart-cart") || "[]"
      ) as Array<{
        productId: string;
        name: string;
        thumbnail: string;
        price: number;
        quantity: number;
        sellerId: string;
      }>;

      const existingItem = existingCart.find(
        (item) => item.productId === product._id
      );

      if (existingItem) {
        setActionMessage("This product is already in your cart.");
        setAddingToCart(false);
        return;
      }

      const effectivePrice =
        typeof product.discountPrice === "number" &&
        product.discountPrice < product.price
          ? product.discountPrice
          : product.price;

      existingCart.push({
        productId: product._id,
        name: product.name,
        thumbnail: product.thumbnail,
        price: effectivePrice,
        quantity: 1,
        sellerId: product.seller?.id || "",
      });

      localStorage.setItem(
        "pixelmart-cart",
        JSON.stringify(existingCart)
      );

      setActionMessage("Product added to your cart.");
    } catch (err) {
      console.error("Add to cart error:", err);
      setActionMessage("Unable to add this product to your cart.");
    } finally {
      setAddingToCart(false);
    }
  };

  const buyNow = () => {
    if (!product || !requireBuyerLogin()) return;

    addToCart();
    router.push("/cart");
  };

  const galleryImages = [
    product?.thumbnail,
    ...(product?.images || []),
  ].filter(
    (image, index, array): image is string =>
      Boolean(image) && array.indexOf(image) === index
  );

  const hasDiscount =
    product?.discountPrice !== undefined &&
    product.discountPrice < product.price;

  const effectivePrice =
    hasDiscount && product
      ? product.discountPrice!
      : product?.price || 0;

  if (loading || sessionLoading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F8F5F0]">
        <div className="flex flex-col items-center gap-3 text-[#80583F]">
          <Loader2 className="animate-spin" size={34} />
          <p className="text-sm font-medium">
            Loading product details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F8F5F0] px-4">
        <div className="max-w-md rounded-2xl border border-[#E9DED2] bg-white p-8 text-center">
          <Package
            size={40}
            className="mx-auto mb-4 text-[#A88970]"
          />
          <h1 className="text-xl font-bold text-[#38291F]">
            Product unavailable
          </h1>
          <p className="mt-2 text-sm text-[#897969]">
            {error || "This product could not be found."}
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex rounded-xl bg-[#80583F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#68452F]"
          >
            Back to Explore
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F5F0]">
      {/* Breadcrumb */}
      <div className="border-b border-[#E9DED2] bg-[#F2EBE2]">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#80583F] transition hover:text-[#38291F]"
          >
            <ArrowLeft size={16} />
            Back to Explore Products
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Main product information */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          {/* Product images */}
          <section>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#E9DED2] bg-[#EEE6DC]">
              {selectedImage ? (
                <Image
                  src={selectedImage}
                  alt={product.name}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-contain"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[#A88970]">
                  <ImageIcon size={64} strokeWidth={1.2} />
                </div>
              )}

              {hasDiscount && (
                <span className="absolute left-5 top-5 rounded-full bg-[#80583F] px-4 py-2 text-xs font-bold text-white">
                  Special Price
                </span>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {galleryImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-[#EEE6DC] transition ${
                      selectedImage === image
                        ? "border-[#80583F]"
                        : "border-transparent hover:border-[#C6AA91]"
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} preview ${index + 1}`}
                      fill
                      unoptimized
                      sizes="120px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Product details and purchase */}
          <section>
            <span className="inline-flex rounded-full bg-[#EFE5D9] px-4 py-2 text-xs font-semibold text-[#80583F]">
              {product.category}
            </span>

            <h1 className="mt-5 font-[family-name:var(--font-manrope)] text-3xl font-bold leading-tight text-[#38291F] sm:text-4xl">
              {product.name}
            </h1>

            {product.shortDescription && (
              <p className="mt-4 text-base leading-7 text-[#806C5C]">
                {product.shortDescription}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <Star
                  size={18}
                  className="fill-amber-400 text-amber-400"
                />
                <span className="font-bold text-[#38291F]">
                  {Number(product.averageRating || 0).toFixed(1)}
                </span>
                <span className="text-[#897969]">
                  ({product.reviewCount || 0} reviews)
                </span>
              </div>

              <span className="text-[#C4B3A2]">|</span>

              <span className="text-[#897969]">
                {product.totalSales || 0} sales
              </span>
            </div>

            {/* Seller */}
            <div className="mt-7 flex items-center gap-3 border-y border-[#E9DED2] py-5">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[#EFE5D9]">
                {product.seller?.image ? (
                  <Image
                    src={product.seller.image}
                    alt={product.seller.name}
                    fill
                    unoptimized
                    sizes="48px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-bold text-[#80583F]">
                    {product.seller?.name?.charAt(0) || "S"}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs text-[#9A8878]">
                  Created by
                </p>
                <p className="font-semibold text-[#38291F]">
                  {product.seller?.name || "PixelMart Seller"}
                </p>
              </div>
            </div>

            {/* Price */}
            <div className="mt-7 rounded-2xl bg-[#F1E9DF] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#897969]">
                Product Price
              </p>

              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold text-[#38291F]">
                  {formatPrice(effectivePrice)}
                </span>

                {hasDiscount && (
                  <span className="text-lg text-[#A99A8D] line-through">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>

              {hasDiscount && (
                <p className="mt-1 text-sm font-semibold text-[#80583F]">
                  You save{" "}
                  {formatPrice(product.price - effectivePrice)}
                </p>
              )}
            </div>

            {/* Purchase actions */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={buyNow}
                disabled={addingToCart}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#80583F] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#68452F] disabled:opacity-60"
              >
                <Zap size={18} />
                Buy Now
              </button>

              <button
                type="button"
                onClick={addToCart}
                disabled={addingToCart}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#80583F] bg-white px-5 py-4 text-sm font-bold text-[#80583F] transition hover:bg-[#F4ECE3] disabled:opacity-60"
              >
                {addingToCart ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <ShoppingCart size={18} />
                )}
                Add to Cart
              </button>
            </div>

            {actionMessage && (
              <div className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-[#E4D8CA] bg-white px-4 py-3 text-sm text-[#68452F]">
                <p>{actionMessage}</p>
                <button
                  type="button"
                  onClick={() => setActionMessage("")}
                  aria-label="Dismiss message"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-[#E9DED2] bg-white p-3">
                <Download size={18} className="text-[#80583F]" />
                <span className="text-xs font-medium text-[#68452F]">
                  Digital Download
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-[#E9DED2] bg-white p-3">
                <Package size={18} className="text-[#80583F]" />
                <span className="text-xs font-medium text-[#68452F]">
                  Instant Access
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Description */}
        <section className="mt-14 border-t border-[#E9DED2] pt-10">
          <h2 className="font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#38291F]">
            About This Product
          </h2>

          <div className="mt-5 max-w-4xl whitespace-pre-line text-sm leading-8 text-[#806C5C]">
            {product.description}
          </div>
        </section>

        {/* Product information */}
        <section className="mt-12 border-t border-[#E9DED2] pt-10">
          <h2 className="font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#38291F]">
            Product Information
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E9DED2] bg-white p-5">
              <File className="mb-3 text-[#80583F]" size={21} />
              <p className="text-xs text-[#9A8878]">File Type</p>
              <p className="mt-1 font-semibold text-[#38291F]">
                {product.assetType || "Not specified"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9DED2] bg-white p-5">
              <Package className="mb-3 text-[#80583F]" size={21} />
              <p className="text-xs text-[#9A8878]">File Size</p>
              <p className="mt-1 font-semibold text-[#38291F]">
                {product.fileSize || "Not specified"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9DED2] bg-white p-5">
              <CalendarDays className="mb-3 text-[#80583F]" size={21} />
              <p className="text-xs text-[#9A8878]">Last Updated</p>
              <p className="mt-1 font-semibold text-[#38291F]">
                {formatDate(product.updatedAt)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9DED2] bg-white p-5">
              <Tag className="mb-3 text-[#80583F]" size={21} />
              <p className="text-xs text-[#9A8878]">Category</p>
              <p className="mt-1 font-semibold text-[#38291F]">
                {product.category}
              </p>
            </div>
          </div>

          {product.tags && product.tags.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-bold text-[#38291F]">
                Product Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag, index) => (
                  <span
                    key={`${tag}-${index}`}
                    className="rounded-full bg-[#EFE5D9] px-4 py-2 text-xs font-medium text-[#80583F]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Customer reviews */}
        <section className="mt-12 border-t border-[#E9DED2] pt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#38291F]">
                Customer Reviews
              </h2>
              <p className="mt-2 text-sm text-[#897969]">
                Reviews from customers who purchased this product.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-[#EFE5D9] px-4 py-3">
              <Star
                size={18}
                className="fill-amber-400 text-amber-400"
              />
              <span className="font-bold text-[#38291F]">
                {Number(product.averageRating || 0).toFixed(1)}
              </span>
              <span className="text-xs text-[#897969]">
                ({product.reviewCount || 0})
              </span>
            </div>
          </div>

          {reviews.length > 0 ? (
            <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
              {reviews.map((review, index) => {
                const reviewer =
                  review.reviewer || review.user;

                return (
                  <article
                    key={review._id || review.id || index}
                    className="rounded-2xl border border-[#E9DED2] bg-white p-6"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-[#38291F]">
                        {reviewer?.name || "Customer"}
                      </p>
                      <span className="text-xs text-[#9A8878]">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <Star
                          key={starIndex}
                          size={15}
                          className={
                            starIndex < review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-[#DCCBB8]"
                          }
                        />
                      ))}
                    </div>

                    <p className="mt-3 text-sm leading-7 text-[#806C5C]">
                      {review.comment}
                    </p>

                    {review.verifiedPurchase && (
                      <p className="mt-3 text-xs font-semibold text-[#80583F]">
                        Verified Purchase
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-7 rounded-2xl border border-dashed border-[#DCCBB8] bg-white px-6 py-10 text-center">
              <Star
                size={30}
                className="mx-auto mb-3 text-[#B49A82]"
              />
              <p className="font-semibold text-[#38291F]">
                No reviews yet
              </p>
              <p className="mt-2 text-sm text-[#897969]">
                Customer reviews will appear here after eligible purchases.
              </p>
            </div>
          )}
        </section>

        {/* Back to marketplace */}
        <div className="mt-12 border-t border-[#E9DED2] pt-8 text-center">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 rounded-xl border border-[#80583F] px-6 py-3 text-sm font-semibold text-[#80583F] transition hover:bg-[#EFE5D9]"
          >
            <ArrowLeft size={16} />
            Continue Exploring Products
          </Link>
        </div>
      </div>
    </main>
  );
}
