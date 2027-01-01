"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface SellerReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  product: {
    id: string;
    name: string;
    thumbnail: string;
  };
  reviewer: {
    name: string;
    image: string;
  };
}

interface SellerProduct {
  id: string;
  name: string;
}

interface ReviewsResponse {
  success: boolean;
  message?: string;
  data?: {
    reviews: SellerReview[];
    products: SellerProduct[];
    summary: {
      totalReviews: number;
      averageRating: number;
    };
  };
}

const cardStyle =
  "rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm";

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [totalReviews, setTotalReviews] = useState(0);
  const [averageRating, setAverageRating] = useState(0);

  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedRating, setSelectedRating] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const params = new URLSearchParams();

      if (selectedProduct) {
        params.set("productId", selectedProduct);
      }

      if (selectedRating) {
        params.set("rating", selectedRating);
      }

      const query = params.toString();
      const url = `${API_URL}/api/seller/reviews${query ? `?${query}` : ""}`;

      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result: ReviewsResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Failed to load reviews.");
      }

      setReviews(result.data.reviews);
      setProducts(result.data.products);
      setTotalReviews(result.data.summary.totalReviews);
      setAverageRating(result.data.summary.averageRating);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedProduct, selectedRating]);

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews]);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const renderStars = (rating: number) => (
    <span className="text-sm tracking-wide text-[#B88962]">
      {"★".repeat(rating)}
      <span className="text-[#E8DED2]">
        {"★".repeat(5 - rating)}
      </span>
    </span>
  );

  const resetFilters = () => {
    setSelectedProduct("");
    setSelectedRating("");
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-[#9A806B]">
          Seller Dashboard
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#38291F] sm:text-3xl">
          Customer Reviews
        </h1>
        <p className="mt-2 text-sm text-[#806F61]">
          See what customers are saying about your products.
        </p>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={cardStyle}>
          <p className="text-sm text-[#806F61]">Reviews Found</p>
          <p className="mt-3 text-3xl font-bold text-[#38291F]">
            {totalReviews}
          </p>
          <p className="mt-1 text-xs text-[#9A806B]">
            Based on the current filters
          </p>
        </div>

        <div className={cardStyle}>
          <p className="text-sm text-[#806F61]">Average Rating</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-3xl font-bold text-[#38291F]">
              {averageRating.toFixed(2)}
            </span>
            <div>
              {renderStars(Math.round(averageRating))}
              <p className="mt-1 text-xs text-[#9A806B]">
                Out of 5 stars
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={`${cardStyle} space-y-4`}>
        <div>
          <h2 className="font-semibold text-[#38291F]">
            Filter Reviews
          </h2>
          <p className="mt-1 text-sm text-[#806F61]">
            Narrow down reviews by product or rating.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="productFilter"
              className="mb-2 block text-sm font-medium text-[#5D4939]"
            >
              Product
            </label>
            <select
              id="productFilter"
              value={selectedProduct}
              onChange={(event) => setSelectedProduct(event.target.value)}
              className="w-full rounded-xl border border-[#E8DED2] bg-[#FDFBF8] px-4 py-3 text-sm text-[#38291F] outline-none focus:border-[#B88962]"
            >
              <option value="">All my products</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ratingFilter"
              className="mb-2 block text-sm font-medium text-[#5D4939]"
            >
              Rating
            </label>
            <select
              id="ratingFilter"
              value={selectedRating}
              onChange={(event) => setSelectedRating(event.target.value)}
              className="w-full rounded-xl border border-[#E8DED2] bg-[#FDFBF8] px-4 py-3 text-sm text-[#38291F] outline-none focus:border-[#B88962]"
            >
              <option value="">All ratings</option>
              <option value="5">5 stars</option>
              <option value="4">4 stars</option>
              <option value="3">3 stars</option>
              <option value="2">2 stars</option>
              <option value="1">1 star</option>
            </select>
          </div>
        </div>

        {(selectedProduct || selectedRating) && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-semibold text-[#80583F] hover:text-[#38291F]"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Reviews */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#38291F]">
            Customer Feedback
          </h2>
          <span className="text-sm text-[#806F61]">
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </span>
        </div>

        {loading ? (
          <div className={`${cardStyle} py-12 text-center`}>
            <p className="text-sm text-[#806F61]">
              Loading reviews...
            </p>
          </div>
        ) : error ? (
          <div className={`${cardStyle} py-10 text-center`}>
            <p className="font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void fetchReviews()}
              className="mt-4 rounded-xl bg-[#38291F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#594332]"
            >
              Try Again
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <div className={`${cardStyle} py-14 text-center`}>
            <div className="text-4xl">☆</div>
            <h3 className="mt-3 font-semibold text-[#38291F]">
              No reviews found
            </h3>
            <p className="mt-2 text-sm text-[#806F61]">
              There are no published reviews matching your selected filters.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <article key={review._id} className={cardStyle}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#80583F]">
                      {review.product.name}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      {renderStars(review.rating)}
                      <span className="text-xs text-[#9A806B]">
                        {review.rating}/5
                      </span>
                    </div>
                  </div>

                  <span className="shrink-0 text-xs text-[#9A806B]">
                    {formatDate(review.createdAt)}
                  </span>
                </div>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#594A3E]">
                  {review.comment}
                </p>

                <div className="mt-5 flex items-center gap-3 border-t border-[#F0E9E1] pt-4">
                  {review.reviewer.image ? (
                    <img
                      src={review.reviewer.image}
                      alt=""
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFE7DC] text-sm font-semibold text-[#80583F]">
                      {review.reviewer.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div>
                    <p className="text-sm font-semibold text-[#38291F]">
                      {review.reviewer.name}
                    </p>
                    <p className="text-xs text-[#9A806B]">
                      Customer review
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}