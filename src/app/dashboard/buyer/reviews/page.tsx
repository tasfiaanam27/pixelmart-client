"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

type ProductInfo = {
    _id?: string;
    id?: string;
    name?: string;
    title?: string;
    thumbnail?: string;
    image?: string;
};

type Review = {
    _id: string;
    productId: string | ProductInfo;
    rating: number;
    comment: string;
    status?: string;
    createdAt?: string;
    updatedAt?: string;
    product?: ProductInfo;
    productName?: string;
    productImage?: string;
};

type OrderItem = {
    productId: string | ProductInfo;
    name?: string;
    title?: string;
    thumbnail?: string;
    image?: string;
};

type Order = {
    _id: string;
    status?: string;
    orderStatus?: string;
    paymentStatus?: string;
    items?: OrderItem[];
};

type EligibleProduct = {
    id: string;
    name: string;
    image?: string;
};

function getResponseData(result: any): any {
    return result?.data ?? result;
}

function getProductId(value: string | ProductInfo | undefined): string {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value._id || value.id || "";
}

function getProductName(item: OrderItem): string {
    if (typeof item.productId === "object" && item.productId) {
        return (
            item.productId.name ||
            item.productId.title ||
            item.name ||
            item.title ||
            "Purchased product"
        );
    }

    return item.name || item.title || "Purchased product";
}

function getProductImage(item: OrderItem): string | undefined {
    if (typeof item.productId === "object" && item.productId) {
        return (
            item.productId.thumbnail ||
            item.productId.image ||
            item.thumbnail ||
            item.image
        );
    }

    return item.thumbnail || item.image;
}

function getReviewProductName(review: Review): string {
    if (review.product?.name || review.product?.title) {
        return review.product.name || review.product.title || "Product";
    }

    if (review.productName) return review.productName;

    if (typeof review.productId === "object") {
        return (
            review.productId.name ||
            review.productId.title ||
            "Purchased product"
        );
    }

    return "Purchased product";
}

function getReviewProductImage(review: Review): string | undefined {
    return (
        review.product?.thumbnail ||
        review.product?.image ||
        review.productImage ||
        (typeof review.productId === "object"
            ? review.productId.thumbnail || review.productId.image
            : undefined)
    );
}

function formatDate(date?: string): string {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export default function BuyerReviewsPage() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingReview, setEditingReview] = useState<Review | null>(null);
    const [selectedProductId, setSelectedProductId] = useState("");
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    const loadPageData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [reviewsResponse, ordersResponse] = await Promise.all([
                fetch(`${API_URL}/api/reviews/my`, {
                    method: "GET",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    cache: "no-store",
                }),
                fetch(`${API_URL}/api/orders/my`, {
                    method: "GET",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    cache: "no-store",
                }),
            ]);

            const reviewsResult = await reviewsResponse.json();
            const ordersResult = await ordersResponse.json();

            if (!reviewsResponse.ok) {
                throw new Error(
                    reviewsResult.message || "Could not load your reviews."
                );
            }

            if (!ordersResponse.ok) {
                throw new Error(
                    ordersResult.message || "Could not load your purchases."
                );
            }

            const reviewData = getResponseData(reviewsResult);
            const orderData = getResponseData(ordersResult);

            setReviews(
                Array.isArray(reviewData)
                    ? reviewData
                    : Array.isArray(reviewData?.reviews)
                        ? reviewData.reviews
                        : []
            );

            setOrders(
                Array.isArray(orderData)
                    ? orderData
                    : Array.isArray(orderData?.orders)
                        ? orderData.orders
                        : []
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while loading your reviews."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPageData();
    }, [loadPageData]);

    // Only completed orders qualify for reviews, matching the backend check.
    // Only successfully paid and completed orders qualify for reviews.
    const eligibleProducts = useMemo(() => {
        const products = new Map<string, EligibleProduct>();

        orders.forEach((order) => {
            const orderStatus = (
                order.orderStatus || order.status || ""
            ).toLowerCase();

            const paymentStatus = (
                order.paymentStatus || ""
            ).toLowerCase();

            if (orderStatus !== "completed") return;
            if (paymentStatus !== "paid") return;

            (order.items || []).forEach((item) => {
                const id = getProductId(item.productId);

                if (!id) return;

                if (!products.has(id)) {
                    products.set(id, {
                        id,
                        name: getProductName(item),
                        image: getProductImage(item),
                    });
                }
            });
        });

        return Array.from(products.values());
    }, [orders]);

    const reviewedProductIds = useMemo(() => {
        return new Set(reviews.map((review) => getProductId(review.productId)));
    }, [reviews]);

    const productsToReview = useMemo(() => {
        return eligibleProducts.filter(
            (product) => !reviewedProductIds.has(product.id)
        );
    }, [eligibleProducts, reviewedProductIds]);

    function openCreateModal(productId?: string) {
        setEditingReview(null);
        setSelectedProductId(productId || productsToReview[0]?.id || "");
        setRating(5);
        setComment("");
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function openEditModal(review: Review) {
        setEditingReview(review);
        setSelectedProductId(getProductId(review.productId));
        setRating(review.rating);
        setComment(review.comment);
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function closeModal() {
        if (saving) return;

        setModalOpen(false);
        setEditingReview(null);
        setSelectedProductId("");
        setRating(5);
        setComment("");
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!editingReview && !selectedProductId) {
            setError("Please select a product to review.");
            return;
        }

        if (!comment.trim()) {
            setError("Please write a comment for your review.");
            return;
        }

        if (comment.trim().length > 2000) {
            setError("Your review must be 2,000 characters or fewer.");
            return;
        }

        setSaving(true);

        try {
            const url = editingReview
                ? `${API_URL}/api/reviews/${editingReview._id}`
                : `${API_URL}/api/reviews/${selectedProductId}`;

            const response = await fetch(url, {
                method: editingReview ? "PATCH" : "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    rating,
                    comment: comment.trim(),
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    (editingReview
                        ? "Could not update your review."
                        : "Could not submit your review.")
                );
            }

            setSuccess(
                editingReview
                    ? "Your review has been updated."
                    : "Your review has been submitted."
            );

            setModalOpen(false);
            setEditingReview(null);
            setComment("");
            setRating(5);

            await loadPageData();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(review: Review) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this review?"
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            const response = await fetch(
                `${API_URL}/api/reviews/${review._id}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Could not delete your review.");
            }

            setSuccess("Your review has been deleted.");
            await loadPageData();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Could not delete your review."
            );
        }
    }

    return (
        <div className="min-h-screen bg-[#F8F5F0] px-4 py-6 text-[#38291F] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="mb-2 text-sm font-medium text-[#A07858]">
                            YOUR ACCOUNT
                        </p>
                        <h1 className="text-3xl font-bold tracking-tight">
                            My Reviews
                        </h1>
                        <p className="mt-2 text-sm text-[#806B5A]">
                            Share your experience and manage the reviews you have written.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => openCreateModal()}
                        disabled={productsToReview.length === 0}
                        className="rounded-xl bg-[#80583F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#68452F] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        + Write a Review
                    </button>
                </div>

                {error && !modalOpen && (
                    <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                        {success}
                    </div>
                )}

                {loading ? (
                    <div className="rounded-2xl border border-[#E8DED2] bg-white p-10 text-center">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#E8DED2] border-t-[#80583F]" />
                        <p className="text-sm text-[#806B5A]">Loading your reviews...</p>
                    </div>
                ) : (
                    <>
                        <section className="mb-8">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold">Products to Review</h2>
                                    <p className="mt-1 text-sm text-[#806B5A]">
                                        Products from your completed purchases.
                                    </p>
                                </div>
                                <span className="rounded-full bg-[#EFE7DC] px-3 py-1 text-sm font-semibold text-[#80583F]">
                                    {productsToReview.length}
                                </span>
                            </div>

                            {productsToReview.length === 0 ? (
                                <div className="rounded-2xl border border-[#E8DED2] bg-white p-6 text-sm text-[#806B5A]">
                                    You have no eligible products waiting for a review. Once you
                                    complete a purchase, you can share your feedback here.
                                </div>
                            ) : (
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {productsToReview.map((product) => (
                                        <div
                                            key={product.id}
                                            className="flex items-center gap-4 rounded-2xl border border-[#E8DED2] bg-white p-4"
                                        >
                                            {product.image ? (
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    className="h-16 w-16 rounded-xl object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#EFE7DC] text-2xl">
                                                    ✦
                                                </div>
                                            )}

                                            <div className="min-w-0 flex-1">
                                                <h3 className="line-clamp-2 text-sm font-semibold">
                                                    {product.name}
                                                </h3>
                                                <button
                                                    type="button"
                                                    onClick={() => openCreateModal(product.id)}
                                                    className="mt-2 text-sm font-semibold text-[#80583F] hover:underline"
                                                >
                                                    Write a review
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section>
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold">Your Submitted Reviews</h2>
                                    <p className="mt-1 text-sm text-[#806B5A]">
                                        Reviews you have written for your purchased products.
                                    </p>
                                </div>
                                <span className="rounded-full bg-[#EFE7DC] px-3 py-1 text-sm font-semibold text-[#80583F]">
                                    {reviews.length}
                                </span>
                            </div>

                            {reviews.length === 0 ? (
                                <div className="rounded-2xl border border-[#E8DED2] bg-white px-6 py-12 text-center">
                                    <div className="mb-3 text-4xl">☆</div>
                                    <h3 className="font-semibold">No reviews yet</h3>
                                    <p className="mx-auto mt-2 max-w-md text-sm text-[#806B5A]">
                                        After completing a purchase, you can write a review and
                                        your submitted reviews will appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {reviews.map((review) => (
                                        <article
                                            key={review._id}
                                            className="rounded-2xl border border-[#E8DED2] bg-white p-5"
                                        >
                                            <div className="flex flex-col gap-4 sm:flex-row">
                                                {getReviewProductImage(review) ? (
                                                    <img
                                                        src={getReviewProductImage(review)}
                                                        alt={getReviewProductName(review)}
                                                        className="h-20 w-20 rounded-xl object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#EFE7DC] text-2xl">
                                                        ✦
                                                    </div>
                                                )}

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                                        <div>
                                                            <h3 className="font-bold">
                                                                {getReviewProductName(review)}
                                                            </h3>
                                                            <div
                                                                className="mt-1 text-lg tracking-wide text-[#B88962]"
                                                                aria-label={`${review.rating} out of 5 stars`}
                                                            >
                                                                {"★".repeat(
                                                                    Math.max(0, Math.min(5, review.rating))
                                                                )}
                                                                <span className="text-[#DCCBB8]">
                                                                    {"★".repeat(
                                                                        5 - Math.max(0, Math.min(5, review.rating))
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <span className="text-xs text-[#9A8878]">
                                                            {formatDate(review.updatedAt || review.createdAt)}
                                                        </span>
                                                    </div>

                                                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#6F5A49]">
                                                        {review.comment}
                                                    </p>

                                                    <div className="mt-4 flex flex-wrap items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(review)}
                                                            className="rounded-lg border border-[#DCCBB8] px-4 py-2 text-xs font-semibold text-[#80583F] transition hover:bg-[#F8F5F0]"
                                                        >
                                                            Edit review
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(review)}
                                                            className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                                        >
                                                            Delete review
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-5 flex items-start justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-bold">
                                    {editingReview ? "Edit Your Review" : "Write a Review"}
                                </h2>
                                <p className="mt-1 text-sm text-[#806B5A]">
                                    {editingReview
                                        ? "Update your rating and feedback."
                                        : "Tell others about your experience with this product."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                aria-label="Close"
                                className="rounded-lg px-2 py-1 text-xl text-[#806B5A] hover:bg-[#F8F5F0]"
                            >
                                ×
                            </button>
                        </div>

                        {error && (
                            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {!editingReview && (
                                <div>
                                    <label
                                        htmlFor="review-product"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Product
                                    </label>
                                    <select
                                        id="review-product"
                                        value={selectedProductId}
                                        onChange={(event) =>
                                            setSelectedProductId(event.target.value)
                                        }
                                        required
                                        className="w-full rounded-xl border border-[#DCCBB8] bg-white px-4 py-3 text-sm outline-none focus:border-[#80583F]"
                                    >
                                        <option value="">Select a purchased product</option>
                                        {productsToReview.map((product) => (
                                            <option key={product.id} value={product.id}>
                                                {product.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    Your Rating
                                </label>
                                <div className="flex items-center gap-2">
                                    {[1, 2, 3, 4, 5].map((value) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setRating(value)}
                                            aria-label={`Rate ${value} out of 5`}
                                            className={`text-3xl transition ${value <= rating
                                                    ? "text-[#B88962]"
                                                    : "text-[#DCCBB8]"
                                                }`}
                                        >
                                            ★
                                        </button>
                                    ))}
                                    <span className="ml-2 text-sm text-[#806B5A]">
                                        {rating}/5
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="review-comment"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    Your Review
                                </label>
                                <textarea
                                    id="review-comment"
                                    value={comment}
                                    onChange={(event) => setComment(event.target.value)}
                                    rows={5}
                                    maxLength={2000}
                                    required
                                    placeholder="What did you think about this product?"
                                    className="w-full resize-y rounded-xl border border-[#DCCBB8] px-4 py-3 text-sm outline-none focus:border-[#80583F]"
                                />
                                <p className="mt-1 text-right text-xs text-[#9A8878]">
                                    {comment.length}/2000
                                </p>
                            </div>

                            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-xl border border-[#DCCBB8] px-5 py-3 text-sm font-semibold text-[#80583F] hover:bg-[#F8F5F0] disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving || (!editingReview && !selectedProductId)}
                                    className="rounded-xl bg-[#80583F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#68452F] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingReview
                                            ? "Update Review"
                                            : "Submit Review"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
