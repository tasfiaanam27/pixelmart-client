"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  PackageSearch,
  RotateCcw,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ExploreSeller {
  id: string;
  name: string;
  image?: string;
}

interface ExploreProduct {
  _id: string;
  name: string;
  description: string;
  category: string;
  assetType: string;
  thumbnail: string;
  price: number;
  discountPrice?: number;
  averageRating: number;
  reviewCount: number;
  totalSales: number;
  seller: ExploreSeller;
}

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface FilterOptions {
  categories: string[];
  fileTypes: string[];
}

interface ProductResponse {
  success: boolean;
  data: ExploreProduct[];
  pagination: PaginationData;
  filters: FilterOptions;
  message?: string;
}

const initialPagination: PaginationData = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
};

const initialFilters: FilterOptions = {
  categories: [],
  fileTypes: [],
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);

export default function ExplorePage() {
  const [products, setProducts] = useState<ExploreProduct[]>([]);
  const [pagination, setPagination] =
    useState<PaginationData>(initialPagination);
  const [filterOptions, setFilterOptions] =
    useState<FilterOptions>(initialFilters);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("");
  const [fileType, setFileType] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Read the homepage search query from the URL on initial load.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialSearch = params.get("q") || "";

    setSearchInput(initialSearch);
    setSearch(initialSearch);
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();

    if (search.trim()) params.set("q", search.trim());
    if (category) params.set("category", category);
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    if (minRating) params.set("minRating", minRating);
    if (fileType) params.set("fileType", fileType);

    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", "12");

    // Keep the search term in the URL so homepage searches are shareable.
    const urlParams = new URLSearchParams();
    if (search.trim()) urlParams.set("q", search.trim());

    window.history.replaceState(
      null,
      "",
      urlParams.toString()
        ? `/explore?${urlParams.toString()}`
        : "/explore"
    );

    try {
      const response = await fetch(
        `${API_URL}/api/products?${params.toString()}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const result: ProductResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load products.");
      }

      setProducts(result.data || []);
      setPagination(result.pagination || initialPagination);
      setFilterOptions(result.filters || initialFilters);
    } catch (err) {
      console.error("Explore products error:", err);
      setProducts([]);
      setPagination(initialPagination);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading products."
      );
    } finally {
      setLoading(false);
    }
  }, [
    search,
    category,
    minPrice,
    maxPrice,
    minRating,
    fileType,
    sort,
    page,
  ]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleApplyFilters = () => {
    const min = minPrice.trim() ? Number(minPrice) : undefined;
    const max = maxPrice.trim() ? Number(maxPrice) : undefined;

    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0))
    ) {
      setError("Please enter valid non-negative prices.");
      return;
    }

    if (min !== undefined && max !== undefined && min > max) {
      setError("Minimum price cannot be greater than maximum price.");
      return;
    }

    setPage(1);
    setMobileFiltersOpen(false);
    loadProducts();
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
    setFileType("");
    setSort("newest");
    setPage(1);
    setMobileFiltersOpen(false);
  };

  const handleSortChange = (value: string) => {
    setSort(value);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === page
    ) {
      return;
    }

    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hasActiveFilters =
    Boolean(category) ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    Boolean(minRating) ||
    Boolean(fileType) ||
    Boolean(search);

  const FilterControls = (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="category"
          className="mb-2 block text-sm font-semibold text-[#38291F]"
        >
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="w-full rounded-xl border border-[#E4D8CA] bg-white px-3 py-3 text-sm text-[#38291F] outline-none transition focus:border-[#80583F]"
        >
          <option value="">All Categories</option>
          {filterOptions.categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-[#38291F]">
          Price Range
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="minPrice" className="sr-only">
              Minimum price
            </label>
            <input
              id="minPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="Min"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              className="w-full min-w-0 rounded-xl border border-[#E4D8CA] bg-white px-3 py-3 text-sm text-[#38291F] outline-none focus:border-[#80583F]"
            />
          </div>
          <div>
            <label htmlFor="maxPrice" className="sr-only">
              Maximum price
            </label>
            <input
              id="maxPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="Max"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              className="w-full min-w-0 rounded-xl border border-[#E4D8CA] bg-white px-3 py-3 text-sm text-[#38291F] outline-none focus:border-[#80583F]"
            />
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="rating"
          className="mb-2 block text-sm font-semibold text-[#38291F]"
        >
          Minimum Rating
        </label>
        <select
          id="rating"
          value={minRating}
          onChange={(event) => setMinRating(event.target.value)}
          className="w-full rounded-xl border border-[#E4D8CA] bg-white px-3 py-3 text-sm text-[#38291F] outline-none focus:border-[#80583F]"
        >
          <option value="">All Ratings</option>
          <option value="1">1+ Stars</option>
          <option value="2">2+ Stars</option>
          <option value="3">3+ Stars</option>
          <option value="4">4+ Stars</option>
          <option value="4.5">4.5+ Stars</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="fileType"
          className="mb-2 block text-sm font-semibold text-[#38291F]"
        >
          File Type
        </label>
        <select
          id="fileType"
          value={fileType}
          onChange={(event) => setFileType(event.target.value)}
          className="w-full rounded-xl border border-[#E4D8CA] bg-white px-3 py-3 text-sm text-[#38291F] outline-none focus:border-[#80583F]"
        >
          <option value="">All File Types</option>
          {filterOptions.fileTypes.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={handleApplyFilters}
        className="w-full rounded-xl bg-[#80583F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#68452F]"
      >
        Apply Filters
      </button>

      <button
        type="button"
        onClick={handleClearFilters}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E4D8CA] px-4 py-3 text-sm font-semibold text-[#68452F] transition hover:bg-[#F4ECE3]"
      >
        <RotateCcw size={15} />
        Clear Filters
      </button>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#F8F5F0]">
      {/* Page heading */}
      <section className="border-b border-[#E9DED2] bg-[#F2EBE2]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#A47755]">
            The PixelMart Marketplace
          </p>
          <h1 className="font-[family-name:var(--font-manrope)] text-3xl font-bold text-[#38291F] sm:text-4xl lg:text-5xl">
            Explore Digital Products
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#806C5C] sm:text-base">
            Discover digital products created by talented independent sellers.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-7 flex max-w-2xl items-center gap-2 rounded-2xl border border-[#E4D8CA] bg-white p-2 shadow-sm"
          >
            <Search className="ml-2 shrink-0 text-[#9A806B]" size={20} />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search products..."
              className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-[#38291F] outline-none placeholder:text-[#AA9A8B]"
              aria-label="Search products"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="rounded-full p-2 text-[#9A806B] hover:bg-[#F4ECE3]"
              >
                <X size={16} />
              </button>
            )}
            <button
              type="submit"
              className="rounded-xl bg-[#80583F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#68452F]"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8 lg:py-12">
        {/* Results toolbar */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-manrope)] text-xl font-bold text-[#38291F]">
              All Products
            </h2>
            <p className="mt-1 text-sm text-[#897969]">
              {loading
                ? "Loading products..."
                : `${pagination.total} product${pagination.total === 1 ? "" : "s"} found`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-[#E4D8CA] bg-white px-4 py-3 text-sm font-semibold text-[#68452F] lg:hidden"
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>

            <label htmlFor="sort" className="sr-only">
              Sort products
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(event) => handleSortChange(event.target.value)}
              className="max-w-[190px] rounded-xl border border-[#E4D8CA] bg-white px-3 py-3 text-sm text-[#38291F] outline-none focus:border-[#80583F]"
            >
              <option value="newest">Recently Added</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="best-selling">Best Selling / Most Popular</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[245px_minmax(0,1fr)]">
          {/* Desktop filters */}
          <aside className="hidden h-fit rounded-2xl border border-[#E9DED2] bg-white p-5 lg:block">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-[family-name:var(--font-manrope)] text-lg font-bold text-[#38291F]">
                Filters
              </h3>
              <SlidersHorizontal size={18} className="text-[#9A806B]" />
            </div>
            {FilterControls}
          </aside>

          {/* Product grid */}
          <div className="min-w-0">
            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-[#E9DED2] bg-white"
                  >
                    <div className="aspect-[4/3] animate-pulse bg-[#EEE6DC]" />
                    <div className="space-y-3 p-4">
                      <div className="h-3 w-1/3 animate-pulse rounded bg-[#EEE6DC]" />
                      <div className="h-5 w-3/4 animate-pulse rounded bg-[#EEE6DC]" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-[#EEE6DC]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => {
                  const hasDiscount =
                    typeof product.discountPrice === "number" &&
                    product.discountPrice < product.price;

                  return (
                    <article
                      key={product._id}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9DED2] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#38291F]/10"
                    >
                      <Link
                        href={`/products/${product._id}`}
                        className="relative block aspect-[4/3] overflow-hidden bg-[#F0E9E0]"
                      >
                        {product.thumbnail ? (
                          <Image
                            src={product.thumbnail}
                            alt={product.name}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                            className="object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#B49A82]">
                            <PackageSearch size={42} strokeWidth={1.2} />
                          </div>
                        )}
                      </Link>

                      <div className="flex flex-1 flex-col p-4">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="truncate rounded-full bg-[#F4ECE3] px-3 py-1 text-xs font-semibold text-[#80583F]">
                            {product.category}
                          </span>
                          <span className="shrink-0 text-xs text-[#9A8878]">
                            {product.assetType}
                          </span>
                        </div>

                        <Link href={`/products/${product._id}`}>
                          <h3 className="line-clamp-2 min-h-[48px] font-[family-name:var(--font-manrope)] text-base font-bold text-[#38291F] transition hover:text-[#946746]">
                            {product.name}
                          </h3>
                        </Link>

                        <p className="mt-2 text-xs text-[#897969]">
                          By{" "}
                          <span className="font-semibold text-[#68452F]">
                            {product.seller?.name || "PixelMart Seller"}
                          </span>
                        </p>

                        <div className="mt-3 flex items-center gap-1.5 text-sm">
                          <span className="text-amber-500">★</span>
                          <span className="font-semibold text-[#38291F]">
                            {Number(product.averageRating || 0).toFixed(1)}
                          </span>
                          <span className="text-xs text-[#9A8878]">
                            ({product.reviewCount || 0} reviews)
                          </span>
                        </div>

                        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                          <div className="min-w-0">
                            {hasDiscount ? (
                              <>
                                <p className="text-lg font-bold text-[#38291F]">
                                  {formatPrice(product.discountPrice!)}
                                </p>
                                <p className="text-xs text-[#A99A8D] line-through">
                                  {formatPrice(product.price)}
                                </p>
                              </>
                            ) : (
                              <p className="text-lg font-bold text-[#38291F]">
                                {formatPrice(product.price)}
                              </p>
                            )}
                          </div>

                          <Link
                            href={`/products/${product._id}`}
                            className="shrink-0 rounded-xl bg-[#80583F] px-4 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-[#68452F]"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCCBB8] bg-white px-6 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F4ECE3] text-[#80583F]">
                  <PackageSearch size={30} />
                </div>
                <h3 className="font-[family-name:var(--font-manrope)] text-xl font-bold text-[#38291F]">
                  No products found
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-[#897969]">
                  No approved products match your current search and filters.
                  Try changing your search or clearing the filters.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-6 rounded-xl bg-[#80583F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#68452F]"
                >
                  Clear Search & Filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {!loading && pagination.totalPages > 1 && (
              <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                  className="flex items-center gap-1 rounded-xl border border-[#E4D8CA] bg-white px-3 py-2.5 text-sm font-medium text-[#68452F] transition hover:bg-[#F4ECE3] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                {Array.from(
                  { length: pagination.totalPages },
                  (_, index) => index + 1
                )
                  .filter(
                    (pageNumber) =>
                      pageNumber === 1 ||
                      pageNumber === pagination.totalPages ||
                      Math.abs(pageNumber - page) <= 1
                  )
                  .map((pageNumber, index, visiblePages) => {
                    const previous = visiblePages[index - 1];
                    const needsEllipsis =
                      previous !== undefined &&
                      pageNumber - previous > 1;

                    return (
                      <span key={pageNumber} className="contents">
                        {needsEllipsis && (
                          <span className="px-1 text-[#9A8878]">...</span>
                        )}
                        <button
                          type="button"
                          onClick={() => handlePageChange(pageNumber)}
                          aria-current={page === pageNumber ? "page" : undefined}
                          className={`h-10 min-w-10 rounded-xl px-3 text-sm font-semibold transition ${
                            page === pageNumber
                              ? "bg-[#80583F] text-white"
                              : "border border-[#E4D8CA] bg-white text-[#68452F] hover:bg-[#F4ECE3]"
                          }`}
                        >
                          {pageNumber}
                        </button>
                      </span>
                    );
                  })}

                <button
                  type="button"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= pagination.totalPages}
                  className="flex items-center gap-1 rounded-xl border border-[#E4D8CA] bg-white px-3 py-2.5 text-sm font-medium text-[#68452F] transition hover:bg-[#F4ECE3] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile filter panel */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-black/40"
          />

          <div className="absolute right-0 top-0 h-full w-[min(88%,380px)] overflow-y-auto bg-[#F8F5F0] p-5 shadow-2xl">
            <div className="mb-7 flex items-center justify-between">
              <h3 className="font-[family-name:var(--font-manrope)] text-xl font-bold text-[#38291F]">
                Filters
              </h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-2 text-[#68452F] hover:bg-[#EDE3D8]"
              >
                <X size={20} />
              </button>
            </div>
            {FilterControls}
          </div>
        </div>
      )}
    </main>
  );
}
