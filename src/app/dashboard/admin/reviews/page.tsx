"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface AdminReview {
  _id: string;
  productId: string;
  userId: string;
  rating: number;
  comment: string;
  status: "published" | "hidden";
  moderationReason?: string;
  moderatedAt?: string;
  createdAt: string;
  reviewer: {
    id: string;
    name: string;
    email: string;
    image: string;
  };
  product: {
    id: string;
    name: string;
    thumbnail: string;
    category: string;
  };
}

interface ReviewResponse {
  success: boolean;
  data: AdminReview[];
  total: number;
  summary: {
    total: number;
    published: number;
    hidden: number;
  };
  message?: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [summary, setSummary] = useState({
    total: 0,
    published: 0,
    hidden: 0,
  });

  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("all");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [selected, setSelected] = useState<AdminReview | null>(null);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (search.trim()) params.set("search", search.trim());
      if (rating !== "all") params.set("rating", rating);
      if (status !== "all") params.set("status", status);

      const response = await fetch(
        `${API_URL}/api/admin/reviews?${params.toString()}`,
        { credentials: "include" }
      );

      const result: ReviewResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load reviews.");
      }

      setReviews(result.data || []);
      setSummary(result.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search, rating, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchReviews();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchReviews]);

  const hideReview = async (reviewId: string) => {
    const reason = window.prompt(
      "Enter the reason for removing this review from public display:"
    )?.trim() || "";

    if (!reason) {
      window.alert("A moderation reason is required.");
      return;
    }

    if (reason.length > 1000) {
      window.alert("The moderation reason cannot exceed 1000 characters.");
      return;
    }

    if (!window.confirm("Hide this review from the public product page?")) {
      return;
    }

    try {
      setBusyId(reviewId);

      const response = await fetch(
        `${API_URL}/api/admin/reviews/${reviewId}/hide`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to moderate review.");
      }

      setSelected(null);
      await fetchReviews();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyId("");
    }
  };

  const stars = (value: number) => "★".repeat(value) + "☆".repeat(5 - value);

  return (
    <main className="min-h-screen bg-[#F8F5F0] p-4 text-[#38291F] sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7">
          <p className="text-sm font-medium text-[#80583F]">Administration</p>
          <h1 className="mt-1 text-3xl font-bold">Review Management</h1>
          <p className="mt-2 text-sm text-[#806B5B]">
            Monitor customer feedback and moderate reviews that violate marketplace rules.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            ["Total Reviews", summary.total],
            ["Published", summary.published],
            ["Hidden", summary.hidden],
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
            placeholder="Search reviewer, product or comment..."
            className="rounded-xl border border-[#DCCBB8] px-4 py-3 outline-none focus:border-[#80583F]"
          />

          <select
            value={rating}
            onChange={(event) => setRating(event.target.value)}
            className="rounded-xl border border-[#DCCBB8] px-4 py-3"
          >
            <option value="all">All ratings</option>
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>{value} stars</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-xl border border-[#DCCBB8] px-4 py-3"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#E8DCCF] bg-white">
          {loading ? (
            <div className="p-10 text-center text-[#806B5B]">Loading reviews...</div>
          ) : reviews.length === 0 ? (
            <div className="p-10 text-center text-[#806B5B]">No reviews found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="bg-[#EFE7DC] text-[#5D4433]">
                  <tr>
                    <th className="px-5 py-4">Reviewer</th>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Rating</th>
                    <th className="px-5 py-4">Comment</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E7DE]">
                  {reviews.map((review) => (
                    <tr key={review._id} className="align-top">
                      <td className="px-5 py-4">
                        <p className="font-semibold">{review.reviewer.name}</p>
                        <p className="text-xs text-[#806B5B]">{review.reviewer.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {review.product.thumbnail && (
                            <img
                              src={review.product.thumbnail}
                              alt=""
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <p className="max-w-40 font-medium">{review.product.name}</p>
                            <p className="text-xs text-[#806B5B]">{review.product.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="whitespace-nowrap text-amber-600">
                          {stars(review.rating)}
                        </span>
                        <p className="mt-1 text-xs text-[#806B5B]">{review.rating}/5</p>
                      </td>
                      <td className="max-w-64 px-5 py-4">
                        <p className="line-clamp-3">{review.comment}</p>
                      </td>
                      <td className="px-5 py-4">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          review.status === "published"
                            ? "bg-green-100 text-green-800"
                            : "bg-stone-200 text-stone-700"
                        }`}>
                          {review.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => setSelected(review)}
                            className="rounded-lg border border-[#DCCBB8] px-3 py-2 hover:bg-[#F8F5F0]"
                          >
                            View
                          </button>

                          {review.status === "published" && (
                            <button
                              disabled={busyId === review._id}
                              onClick={() => hideReview(review._id)}
                              className="rounded-lg bg-red-700 px-3 py-2 text-white disabled:opacity-50"
                            >
                              Hide
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="mt-3 text-xs text-[#806B5B]">
          Showing up to 500 matching reviews, newest first.
        </p>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Review Details</h2>
              <button onClick={() => setSelected(null)} className="text-2xl">×</button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-[#806B5B]">Reviewer</p>
                <p className="font-semibold">{selected.reviewer.name}</p>
                <p className="text-sm">{selected.reviewer.email}</p>
              </div>

              <div>
                <p className="text-xs text-[#806B5B]">Product</p>
                <p className="font-semibold">{selected.product.name}</p>
              </div>

              <div>
                <p className="text-xs text-[#806B5B]">Rating</p>
                <p className="text-lg text-amber-600">{stars(selected.rating)}</p>
              </div>

              <div>
                <p className="text-xs text-[#806B5B]">Review</p>
                <p className="whitespace-pre-wrap rounded-xl bg-[#F8F5F0] p-4 text-sm">
                  {selected.comment}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#806B5B]">Submitted</p>
                <p className="text-sm">{new Date(selected.createdAt).toLocaleString()}</p>
              </div>

              <div>
                <p className="text-xs text-[#806B5B]">Status</p>
                <p className="font-semibold">{selected.status}</p>
              </div>

              {selected.moderationReason && (
                <div className="rounded-xl bg-red-50 p-4">
                  <p className="text-xs font-semibold text-red-800">Moderation reason</p>
                  <p className="mt-1 text-sm text-red-700">{selected.moderationReason}</p>
                  {selected.moderatedAt && (
                    <p className="mt-2 text-xs text-red-600">
                      Moderated: {new Date(selected.moderatedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              )}

              {selected.status === "published" && (
                <button
                  disabled={busyId === selected._id}
                  onClick={() => hideReview(selected._id)}
                  className="w-full rounded-xl bg-red-700 px-4 py-3 font-semibold text-white disabled:opacity-50"
                >
                  Hide Review
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}