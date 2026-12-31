"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface SellerApplication {
  _id: string;
  storeName: string;
  storeDescription: string;
  productCategory: string;
  portfolioUrl?: string;
  status: "pending" | "approved" | "rejected";
  adminNote?: string;
  createdAt: string;
}

export default function BecomeSellerPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [application, setApplication] =
    useState<SellerApplication | null>(null);

  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login?callbackURL=/become-a-seller");
      return;
    }

    const role = session.user.role || "buyer";

    if (role === "seller") {
      router.replace("/dashboard/seller");
      return;
    }

    if (role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }

    const fetchApplication = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/seller-applications/my`,
          { credentials: "include" }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to load application.");
        }

        setApplication(result.application);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load application status."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, [session, isPending, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await fetch(
        `${API_URL}/api/seller-applications`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            storeName,
            storeDescription,
            productCategory,
            portfolioUrl,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Application submission failed.");
      }

      setApplication(result.application);
      setSuccess("Your Seller application has been submitted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F8F5F0]">
        <p className="text-[#80583F]">Loading your application...</p>
      </main>
    );
  }

  const statusStyles = {
    pending: "bg-amber-100 text-amber-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  return (
    <main className="min-h-screen bg-[#F8F5F0] px-4 py-12 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#B88962]">
            Grow with PixelMart
          </span>

          <h1 className="mt-3 font-[var(--font-manrope)] text-3xl font-bold text-[#38291F] sm:text-4xl">
            Become a Seller
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-[#806B5A]">
            Share your creativity with the PixelMart community and start
            selling your digital products.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {application ? (
          <section className="rounded-2xl border border-[#E5D8C9] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-[#38291F]">
                Your Seller Application
              </h2>

              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${statusStyles[application.status]}`}
              >
                {application.status}
              </span>
            </div>

            <div className="mt-7 space-y-5">
              <div>
                <p className="text-sm text-[#9A8878]">Store Name</p>
                <p className="mt-1 font-semibold text-[#38291F]">
                  {application.storeName}
                </p>
              </div>

              <div>
                <p className="text-sm text-[#9A8878]">Store Description</p>
                <p className="mt-1 text-[#5F4A3A]">
                  {application.storeDescription}
                </p>
              </div>

              <div>
                <p className="text-sm text-[#9A8878]">Product Category</p>
                <p className="mt-1 font-semibold text-[#38291F]">
                  {application.productCategory}
                </p>
              </div>

              {application.portfolioUrl && (
                <div>
                  <p className="text-sm text-[#9A8878]">Portfolio</p>
                  <a
                    href={application.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 break-all text-[#80583F] underline"
                  >
                    {application.portfolioUrl}
                  </a>
                </div>
              )}

              {application.adminNote && (
                <div className="rounded-xl bg-[#F8F5F0] p-4">
                  <p className="text-sm font-semibold text-[#38291F]">
                    Admin Feedback
                  </p>
                  <p className="mt-2 text-sm text-[#806B5A]">
                    {application.adminNote}
                  </p>
                </div>
              )}
            </div>

            {application.status === "pending" && (
              <p className="mt-7 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                Your application is waiting for Admin review.
              </p>
            )}

            {application.status === "approved" && (
              <div className="mt-7">
                <p className="text-sm text-green-700">
                  Congratulations! Your Seller application has been approved.
                </p>
                <button
                  onClick={() => router.push("/dashboard/seller")}
                  className="mt-4 rounded-xl bg-[#80583F] px-6 py-3 font-semibold text-white hover:bg-[#68442F]"
                >
                  Go to Seller Dashboard
                </button>
              </div>
            )}

            {application.status === "rejected" && (
              <div className="mt-7">
                <p className="text-sm text-red-700">
                  Your application was rejected. You can submit a new
                  application with updated information.
                </p>

                <button
                  onClick={() => setApplication(null)}
                  className="mt-4 rounded-xl bg-[#80583F] px-6 py-3 font-semibold text-white hover:bg-[#68442F]"
                >
                  Submit a New Application
                </button>
              </div>
            )}
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-[#E5D8C9] bg-white p-6 shadow-sm sm:p-8"
          >
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#38291F]">
                Store Name *
              </label>
              <input
                required
                maxLength={100}
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Enter your store name"
                className="w-full rounded-xl border border-[#E5D8C9] px-4 py-3 outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#38291F]">
                Store Description *
              </label>
              <textarea
                required
                maxLength={2000}
                rows={5}
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
                placeholder="Tell us about your store and the digital products you plan to sell."
                className="w-full resize-y rounded-xl border border-[#E5D8C9] px-4 py-3 outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#38291F]">
                Product Category *
              </label>
              <select
                required
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                className="w-full rounded-xl border border-[#E5D8C9] bg-white px-4 py-3 outline-none focus:border-[#80583F]"
              >
                <option value="">Select a category</option>
                <option value="Website Templates">Website Templates</option>
                <option value="UI Kits">UI Kits</option>
                <option value="Graphics & Illustrations">
                  Graphics & Illustrations
                </option>
                <option value="Source Code">Source Code</option>
                <option value="E-books">E-books</option>
                <option value="Presentation Templates">
                  Presentation Templates
                </option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#38291F]">
                Portfolio URL (Optional)
              </label>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://yourportfolio.com"
                className="w-full rounded-xl border border-[#E5D8C9] px-4 py-3 outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#80583F] px-6 py-3.5 font-semibold text-white transition hover:bg-[#68442F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Seller Application"}
            </button>

            <p className="text-center text-xs text-[#9A8878]">
              Your application will be reviewed by the PixelMart Admin team.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
