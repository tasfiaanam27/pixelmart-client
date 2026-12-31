"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface SellerApplication {
  _id: string;
  userId: string;
  storeName: string;
  storeDescription: string;
  productCategory: string;
  portfolioUrl?: string;
  status: "pending" | "approved" | "rejected";
  adminNote?: string;
  createdAt: string;
}

export default function AdminSellerApplicationsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");

  const fetchApplications = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/api/admin/seller-applications`,
        { credentials: "include" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load Seller applications."
        );
      }

      setApplications(result.applications || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Seller applications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "admin") {
      router.replace("/unauthorized");
      return;
    }

    fetchApplications();
  }, [session, isPending, router, fetchApplications]);

  const reviewApplication = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    const action = status === "approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this application?`)) {
      return;
    }

    setProcessingId(id);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/seller-applications/${id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
            adminNote: notes[id] || "",
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to review application.");
      }

      await fetchApplications();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while reviewing the application."
      );
    } finally {
      setProcessingId("");
    }
  };

  const filteredApplications = applications.filter(
    (application) => filter === "all" || application.status === filter
  );

  const counts = {
    all: applications.length,
    pending: applications.filter((app) => app.status === "pending").length,
    approved: applications.filter((app) => app.status === "approved").length,
    rejected: applications.filter((app) => app.status === "rejected").length,
  };

  const statusStyles = {
    pending: "bg-amber-100 text-amber-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <p className="text-[#80583F]">Loading applications...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F5F0] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#B88962]">
            Admin Dashboard
          </p>

          <h1 className="mt-2 font-[var(--font-manrope)] text-3xl font-bold text-[#38291F]">
            Seller Applications
          </h1>

          <p className="mt-2 text-[#806B5A]">
            Review applications and decide who can become a PixelMart Seller.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              ["all", "Total Applications"],
              ["pending", "Pending"],
              ["approved", "Approved"],
              ["rejected", "Rejected"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-xl border p-4 text-left transition ${
                filter === key
                  ? "border-[#80583F] bg-[#EFE7DC]"
                  : "border-[#E5D8C9] bg-white hover:border-[#B88962]"
              }`}
            >
              <p className="text-sm text-[#806B5A]">{label}</p>
              <p className="mt-2 text-2xl font-bold text-[#38291F]">
                {counts[key]}
              </p>
            </button>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#38291F]">
            {filter === "all"
              ? "All Applications"
              : `${filter.charAt(0).toUpperCase()}${filter.slice(1)} Applications`}
          </h2>

          <button
            onClick={() => {
              setLoading(true);
              fetchApplications();
            }}
            className="rounded-lg border border-[#DCCBB8] bg-white px-4 py-2 text-sm font-semibold text-[#80583F] hover:bg-[#EFE7DC]"
          >
            Refresh
          </button>
        </div>

        {filteredApplications.length === 0 ? (
          <div className="rounded-2xl border border-[#E5D8C9] bg-white p-10 text-center">
            <h3 className="font-semibold text-[#38291F]">
              No applications found
            </h3>
            <p className="mt-2 text-sm text-[#806B5A]">
              There are no applications in this category yet.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredApplications.map((application) => (
              <article
                key={application._id}
                className="rounded-2xl border border-[#E5D8C9] bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-[#38291F]">
                      {application.storeName}
                    </h3>
                    <p className="mt-1 text-sm text-[#9A8878]">
                      Submitted{" "}
                      {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-xs font-semibold capitalize ${statusStyles[application.status]}`}
                  >
                    {application.status}
                  </span>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#9A8878]">
                      Product Category
                    </p>
                    <p className="mt-1 font-medium text-[#38291F]">
                      {application.productCategory}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#9A8878]">
                      Applicant ID
                    </p>
                    <p className="mt-1 break-all text-sm text-[#5F4A3A]">
                      {application.userId}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#9A8878]">
                    Store Description
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#5F4A3A]">
                    {application.storeDescription}
                  </p>
                </div>

                {application.portfolioUrl && (
                  <div className="mt-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#9A8878]">
                      Portfolio
                    </p>
                    <a
                      href={application.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block break-all text-sm text-[#80583F] underline"
                    >
                      {application.portfolioUrl}
                    </a>
                  </div>
                )}

                {application.adminNote && (
                  <div className="mt-5 rounded-xl bg-[#F8F5F0] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#9A8878]">
                      Previous Admin Note
                    </p>
                    <p className="mt-2 text-sm text-[#5F4A3A]">
                      {application.adminNote}
                    </p>
                  </div>
                )}

                {application.status === "pending" && (
                  <div className="mt-6 border-t border-[#EFE7DC] pt-5">
                    <label className="mb-2 block text-sm font-semibold text-[#38291F]">
                      Admin Note (Optional)
                    </label>

                    <textarea
                      rows={2}
                      value={notes[application._id] || ""}
                      onChange={(event) =>
                        setNotes((previous) => ({
                          ...previous,
                          [application._id]: event.target.value,
                        }))
                      }
                      placeholder="Add feedback for the applicant..."
                      className="w-full rounded-xl border border-[#E5D8C9] px-4 py-3 text-sm outline-none focus:border-[#80583F]"
                    />

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        disabled={processingId === application._id}
                        onClick={() =>
                          reviewApplication(application._id, "approved")
                        }
                        className="rounded-xl bg-[#80583F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#68442F] disabled:opacity-50"
                      >
                        {processingId === application._id
                          ? "Processing..."
                          : "Approve Application"}
                      </button>

                      <button
                        disabled={processingId === application._id}
                        onClick={() =>
                          reviewApplication(application._id, "rejected")
                        }
                        className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        Reject Application
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
