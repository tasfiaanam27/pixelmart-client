"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface OverviewData {
    products: {
        total: number;
        approved: number;
        pending: number;
        rejected: number;
    };
    sales: {
        totalUnitsSold: number;
        grossSales: number;
        commission: number;
        estimatedEarnings: number;
        averageProductRating: number;
    };
    monthlyStatistics: {
        month: string;
        sales: number;
        earnings: number;
    }[];
    bestSellingProducts: {
        productId: string;
        name: string;
        thumbnail: string;
        quantity: number;
        grossSales: number;
        earnings: number;
    }[];
}

const money = (value: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    }).format(value);

const monthLabel = (value: string) => {
    const [year, month] = value.split("-").map(Number);

    return new Date(year, month - 1).toLocaleDateString("en-US", {
        month: "short",
    });
};

function StatCard({
    title,
    value,
    description,
}: {
    title: string;
    value: string;
    description: string;
}) {
    return (
        <div className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-[#947D69]">{title}</p>
            <p className="mt-3 text-2xl font-bold text-[#38291F]">
                {value}
            </p>
            <p className="mt-2 text-xs text-[#A18B78]">{description}</p>
        </div>
    );
}

export default function SellerDashboardPage() {
    const [data, setData] = useState<OverviewData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadOverview() {
            try {
                const response = await fetch(
                    `${API_URL}/api/seller/overview`,
                    {
                        method: "GET",
                        credentials: "include",
                        cache: "no-store",
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to load dashboard."
                    );
                }

                if (active) {
                    setData(result.data);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load dashboard."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadOverview();

        return () => {
            active = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#DCCBB8] border-t-[#80583F]" />
                    <p className="mt-4 text-sm text-[#80583F]">
                        Loading seller overview...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                <p className="font-semibold text-red-800">
                    Unable to load your dashboard
                </p>
                <p className="mt-2 text-sm text-red-700">
                    {error || "No dashboard data was returned."}
                </p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-[#38291F] px-4 py-2 text-sm text-white"
                >
                    Try again
                </button>
            </div>
        );
    }

    const productStats = [
        {
            label: "Total Products",
            value: data.products.total,
            color: "bg-[#EFE7DC]",
        },
        {
            label: "Approved Products",
            value: data.products.approved,
            color: "bg-green-50",
        },
        {
            label: "Pending Products",
            value: data.products.pending,
            color: "bg-yellow-50",
        },
        {
            label: "Rejected Products",
            value: data.products.rejected,
            color: "bg-red-50",
        },
    ];

    const maximum = Math.max(
        ...data.monthlyStatistics.map((item) =>
            Math.max(item.sales, item.earnings)
        ),
        1
    );

    return (
        <div className="space-y-8">
            <div>
                <p className="text-sm font-medium text-[#A18B78]">
                    Seller workspace
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#38291F]">
                    Dashboard Overview
                </h1>
                <p className="mt-2 text-sm text-[#947D69]">
                    Track your products, sales and estimated earnings.
                </p>
            </div>

            {/* Product statistics */}
            <section>
                <h2 className="mb-4 text-lg font-bold text-[#38291F]">
                    Product Statistics
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {productStats.map((item) => (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm"
                        >
                            <div
                                className={`mb-4 h-2 w-10 rounded-full ${item.color}`}
                            />
                            <p className="text-sm text-[#947D69]">
                                {item.label}
                            </p>
                            <p className="mt-2 text-3xl font-bold text-[#38291F]">
                                {item.value}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Sales and earnings */}
            <section>
                <h2 className="mb-4 text-lg font-bold text-[#38291F]">
                    Sales & Earnings
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="Total Units Sold"
                        value={data.sales.totalUnitsSold.toLocaleString()}
                        description="Units from successfully paid orders"
                    />

                    <StatCard
                        title="Gross Sales"
                        value={money(data.sales.grossSales)}
                        description="Before platform commission"
                    />

                    <StatCard
                        title="Platform Commission"
                        value={money(data.sales.commission)}
                        description="10% of successful product sales"
                    />

                    <StatCard
                        title="Estimated Earnings"
                        value={money(data.sales.estimatedEarnings)}
                        description="Your 90% share of gross sales"
                    />
                </div>

                <div className="mt-4 rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm">
                    <p className="text-sm text-[#947D69]">
                        Average Product Rating
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                        <span className="text-3xl font-bold text-[#38291F]">
                            {data.sales.averageProductRating.toFixed(2)}
                        </span>
                        <span className="text-xl text-[#B88962]">★</span>
                        <span className="text-xs text-[#A18B78]">
                            Across your products
                        </span>
                    </div>
                </div>
            </section>

            {/* Monthly charts */}
            <section>
                <h2 className="mb-4 text-lg font-bold text-[#38291F]">
                    Monthly Sales & Earnings
                </h2>

                <div className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm">
                    <div className="mb-5 flex flex-wrap gap-5 text-xs text-[#725D4C]">
                        <span className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-sm bg-[#80583F]" />
                            Gross Sales
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-sm bg-[#DCCBB8]" />
                            Net Earnings
                        </span>
                    </div>

                    <div className="space-y-5">
                        {data.monthlyStatistics.map((item) => (
                            <div key={item.month}>
                                <div className="mb-2 flex justify-between text-xs">
                                    <span className="font-semibold text-[#725D4C]">
                                        {monthLabel(item.month)}
                                    </span>
                                    <span className="text-[#947D69]">
                                        {money(item.sales)} sales
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <div className="h-3 overflow-hidden rounded-full bg-[#F2EBE3]">
                                        <div
                                            className="h-full rounded-full bg-[#80583F]"
                                            style={{
                                                width: `${(item.sales / maximum) * 100}%`,
                                            }}
                                        />
                                    </div>

                                    <div className="h-3 overflow-hidden rounded-full bg-[#F2EBE3]">
                                        <div
                                            className="h-full rounded-full bg-[#DCCBB8]"
                                            style={{
                                                width: `${(item.earnings / maximum) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>

                                <p className="mt-1 text-right text-xs text-[#947D69]">
                                    Net: {money(item.earnings)}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Best-selling products */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-[#38291F]">
                            Best-Selling Products
                        </h2>
                        <p className="mt-1 text-xs text-[#A18B78]">
                            Ranked by paid units sold
                        </p>
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#E8DED2] bg-white shadow-sm">
                    {data.bestSellingProducts.length === 0 ? (
                        <div className="p-10 text-center">
                            <p className="font-semibold text-[#38291F]">
                                No sales yet
                            </p>
                            <p className="mt-2 text-sm text-[#947D69]">
                                Your best-selling products will appear here
                                after successful purchases.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-[#F0E8DF]">
                            {data.bestSellingProducts.map((product, index) => (
                                <div
                                    key={product.productId}
                                    className="flex items-center gap-4 p-4"
                                >
                                    <span className="w-6 text-sm font-bold text-[#A18B78]">
                                        {index + 1}.
                                    </span>

                                    {product.thumbnail ? (
                                        <img
                                            src={product.thumbnail}
                                            alt={product.name}
                                            className="h-14 w-14 rounded-xl border border-[#E8DED2] object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#EFE7DC] text-xl">
                                            ▧
                                        </div>
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-[#38291F]">
                                            {product.name}
                                        </p>
                                        <p className="mt-1 text-xs text-[#947D69]">
                                            {product.quantity} units sold
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-sm font-bold text-[#38291F]">
                                            {money(product.grossSales)}
                                        </p>
                                        <p className="mt-1 text-xs text-[#947D69]">
                                            Gross sales
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}