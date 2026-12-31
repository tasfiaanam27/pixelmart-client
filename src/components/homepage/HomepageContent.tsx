"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Download,
  Heart,
  Layers3,
  Palette,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Zap,
} from "lucide-react";
import type { FormEvent } from "react";
import type {
  HomepageData,
  HomepageProduct,
  HomepageReview,
} from "@/types/homepage";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" as const },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      className="mb-10 max-w-2xl"
    >
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#A87952]">
        {eyebrow}
      </p>
      <h2 className="font-[var(--font-manrope)] text-3xl font-extrabold leading-tight text-[#38291F] sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-7 text-[#806F62]">
          {description}
        </p>
      )}
    </motion.div>
  );
}

function ProductCard({ product }: { product: HomepageProduct }) {
  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const displayPrice = hasDiscount
    ? product.discountPrice!
    : product.price;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.price - product.discountPrice!) / product.price) * 100
      )
    : 0;

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25 }}
      className="group overflow-hidden rounded-2xl border border-[#E9DFD4] bg-white shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#38291F]/10"
    >
      <Link href={`/products/${product._id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#EFE7DC]">
          {product.thumbnail ? (
            <Image
              src={product.thumbnail}
              alt={product.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Layers3 className="h-12 w-12 text-[#B88962]" />
            </div>
          )}

          {hasDiscount && (
            <span className="absolute left-3 top-3 rounded-full bg-[#80583F] px-3 py-1 text-xs font-bold text-white">
              {discountPercentage}% OFF
            </span>
          )}

          <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#594333]">
            {product.category}
          </span>
        </div>

        <div className="p-5">
          <h3 className="line-clamp-1 font-[var(--font-manrope)] text-base font-bold text-[#38291F] transition-colors group-hover:text-[#A87952]">
            {product.name}
          </h3>

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-sm text-[#806F62]">
              <Star className="h-4 w-4 fill-[#C28A4D] text-[#C28A4D]" />
              <span className="font-semibold text-[#38291F]">
                {Number(product.averageRating || 0).toFixed(1)}
              </span>
              <span>({product.reviewCount || 0})</span>
            </div>

            <div className="text-right">
              {hasDiscount && (
                <span className="mr-2 text-xs text-[#A99A8D] line-through">
                  ${product.price.toFixed(2)}
                </span>
              )}
              <span className="font-[var(--font-manrope)] text-lg font-extrabold text-[#80583F]">
                ${displayPrice.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#F0EAE3] pt-4">
            <div className="relative h-7 w-7 overflow-hidden rounded-full bg-[#EFE7DC]">
              {product.seller?.image ? (
                <Image
                  src={product.seller.image}
                  alt={product.seller.name}
                  fill
                  unoptimized
                  sizes="28px"
                  className="object-cover"
                />
              ) : (
                <span className="flex h-full items-center justify-center text-xs font-bold text-[#80583F]">
                  {product.seller?.name?.charAt(0) || "S"}
                </span>
              )}
            </div>
            <span className="line-clamp-1 text-xs font-medium text-[#806F62]">
              {product.seller?.name || "PixelMart Seller"}
            </span>
            <BadgeCheck className="ml-auto h-4 w-4 shrink-0 text-[#B88962]" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function ReviewCard({ review }: { review: HomepageReview }) {
  return (
    <motion.div
      variants={fadeUp}
      className="rounded-2xl border border-[#E9DFD4] bg-white p-6 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-1">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={`h-4 w-4 ${
              index < review.rating
                ? "fill-[#C28A4D] text-[#C28A4D]"
                : "text-[#E4D9CD]"
            }`}
          />
        ))}
      </div>

      <p className="min-h-20 text-sm leading-7 text-[#6F5C4E]">
        &ldquo;{review.comment}&rdquo;
      </p>

      <div className="mt-5 flex items-center gap-3 border-t border-[#F0EAE3] pt-4">
        <div className="relative h-10 w-10 overflow-hidden rounded-full bg-[#EFE7DC]">
          {review.reviewer?.image ? (
            <Image
              src={review.reviewer.image}
              alt={review.reviewer.name}
              fill
              unoptimized
              sizes="40px"
              className="object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center font-bold text-[#80583F]">
              {review.reviewer?.name?.charAt(0) || "C"}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-[#38291F]">
            {review.reviewer?.name || "PixelMart Customer"}
          </p>
          <p className="truncate text-xs text-[#958477]">
            Purchased {review.product?.name || "a digital product"}
          </p>
        </div>
        <BadgeCheck className="h-5 w-5 shrink-0 text-[#B88962]" />
      </div>
    </motion.div>
  );
}

export default function HomepageContent({
  data,
}: {
  data: HomepageData;
}) {
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = String(formData.get("q") || "").trim();

    if (query) {
      window.location.href = `/explore?q=${encodeURIComponent(query)}`;
    } else {
      window.location.href = "/explore";
    }
  };

  const featuredProducts = data.featuredProducts || [];
  const trendingProducts = data.trendingProducts || [];
  const featuredCreators = data.featuredCreators || [];
  const customerReviews = data.customerReviews || [];

  return (
    <main className="overflow-hidden bg-[#F8F5F0]">

      {/* HERO */}
      <section className="relative overflow-hidden px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-24 lg:px-12 lg:pt-28">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#E8D7C5]/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#E8D7C5]/40 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            <motion.div
              variants={fadeUp}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E5D5C4] bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#80583F]"
            >
              <Sparkles className="h-4 w-4" />
              Your creative marketplace
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="max-w-2xl font-[var(--font-manrope)] text-5xl font-extrabold leading-[1.12] tracking-tight text-[#38291F] sm:text-6xl lg:text-7xl"
            >
              Create.
              <br />
              Discover.
              <br />
              <span className="text-[#A87952]">Inspire.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-7 max-w-xl text-base leading-8 text-[#806F62] sm:text-lg"
            >
              Discover beautiful digital products made by talented creators.
              Find the perfect assets for your next big idea, or share your
              creativity with the world.
            </motion.p>

            <motion.form
              variants={fadeUp}
              onSubmit={handleSearch}
              className="mt-9 flex max-w-xl flex-col gap-3 rounded-2xl border border-[#E5D9CC] bg-white p-2 shadow-lg shadow-[#38291F]/5 sm:flex-row"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <Search className="h-5 w-5 shrink-0 text-[#A87952]" />
                <input
                  name="q"
                  type="search"
                  placeholder="Search products, creators, software..."
                  className="h-12 w-full min-w-0 bg-transparent text-sm text-[#38291F] outline-none placeholder:text-[#AA9A8D]"
                />
              </div>

              <button
                type="submit"
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#80583F] px-7 text-sm font-bold text-white transition-colors hover:bg-[#63422F]"
              >
                Search <ArrowRight className="h-4 w-4" />
              </button>
            </motion.form>

            <motion.div
              variants={fadeUp}
              className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[#958477]"
            >
              <span>Popular:</span>
              {["Templates", "Graphics", "Fonts", "UI Kits"].map((item) => (
                <Link
                  key={item}
                  href={`/explore?q=${encodeURIComponent(item)}`}
                  className="rounded-full border border-[#E5D9CC] bg-white/70 px-3 py-1.5 transition-colors hover:border-[#B88962] hover:text-[#80583F]"
                >
                  {item}
                </Link>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} className="mt-8">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-[#38291F] px-7 py-3.5 text-sm font-bold text-white transition-all hover:bg-[#594333] hover:shadow-lg"
              >
                Explore Products <ArrowUpRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Hero visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative mx-auto w-full max-w-xl"
          >
            <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-[#DCC4AC]/50 blur-2xl" />
            <div className="relative rounded-[2rem] border border-[#E6D8C9] bg-[#EFE7DC] p-4 shadow-2xl shadow-[#38291F]/10 sm:p-6">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="flex aspect-[4/5] flex-col justify-between rounded-2xl bg-[#D8C3AD] p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/70">
                    <Palette className="h-5 w-5 text-[#80583F]" />
                  </div>
                  <div>
                    <p className="font-[var(--font-manrope)] text-2xl font-extrabold text-[#38291F]">
                      Design
                    </p>
                    <p className="mt-1 text-xs text-[#6D5140]">
                      Creative assets
                    </p>
                  </div>
                </div>

                <div className="flex aspect-[4/5] flex-col justify-between rounded-2xl bg-[#80583F] p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    <Layers3 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-[var(--font-manrope)] text-2xl font-extrabold text-white">
                      Create
                    </p>
                    <p className="mt-1 text-xs text-white/70">
                      Ready-to-use templates
                    </p>
                  </div>
                </div>

                <div className="col-span-2 flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#A87952]">
                      Made for creators
                    </p>
                    <p className="mt-1 font-[var(--font-manrope)] text-xl font-extrabold text-[#38291F]">
                      Your next idea starts here.
                    </p>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EFE7DC]">
                    <Sparkles className="h-6 w-6 text-[#80583F]" />
                  </div>
                </div>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-6 top-1/3 hidden rounded-2xl border border-[#E9DFD4] bg-white p-4 shadow-xl sm:block"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE7DC]">
                  <Download className="h-5 w-5 text-[#80583F]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#38291F]">
                    Instant downloads
                  </p>
                  <p className="text-[11px] text-[#958477]">
                    Create without waiting
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="border-y border-[#EAE0D5] bg-white px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A87952]">
              Explore possibilities
            </p>
            <h2 className="mt-2 font-[var(--font-manrope)] text-2xl font-extrabold text-[#38291F]">
              Find exactly what you need
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { name: "Graphics & Illustrations", icon: Palette },
              { name: "Templates", icon: Layers3 },
              { name: "Fonts & Typography", icon: Sparkles },
              { name: "UI & Web Assets", icon: ShoppingBag },
            ].map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.name}
                  href={`/explore?category=${encodeURIComponent(category.name)}`}
                  className="group flex items-center gap-3 rounded-xl border border-[#E9DFD4] bg-[#F8F5F0] p-4 transition-all hover:-translate-y-1 hover:border-[#B88962] hover:bg-[#EFE7DC]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#80583F] transition-colors group-hover:bg-[#80583F] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-bold text-[#594333]">
                    {category.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="px-5 py-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Handpicked for you"
              title="Featured Products"
              description="Discover standout digital products selected from our creative marketplace."
            />
            <Link
              href="/explore"
              className="mb-10 inline-flex items-center gap-2 text-sm font-bold text-[#80583F] transition-colors hover:text-[#38291F]"
            >
              Explore all products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {featuredProducts.slice(0, 6).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </motion.div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#DCCBB8] bg-white/70 px-6 py-14 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#B88962]" />
              <h3 className="mt-4 font-bold text-[#38291F]">
                Products are coming soon
              </h3>
              <p className="mt-2 text-sm text-[#806F62]">
                Our creators are preparing amazing digital products for you.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section className="bg-[#EFE7DC] px-5 py-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Popular right now"
              title="Trending Products"
              description="Explore popular digital products that customers are loving."
            />
            <Link
              href="/explore?sort=popular"
              className="mb-10 inline-flex items-center gap-2 text-sm font-bold text-[#80583F] hover:text-[#38291F]"
            >
              View trending <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {trendingProducts.length > 0 ? (
            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {trendingProducts.slice(0, 4).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </motion.div>
          ) : (
            <p className="rounded-xl bg-white/70 p-8 text-center text-sm text-[#806F62]">
              Trending products will appear here as products gain popularity.
            </p>
          )}
        </div>
      </section>

      {/* FEATURED CREATORS */}
      <section className="px-5 py-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Meet the makers"
            title="Featured Creators"
            description="Discover talented sellers sharing their creativity with the PixelMart community."
          />

          {featuredCreators.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCreators.slice(0, 6).map((creator) => (
                <motion.div
                  key={creator.id}
                  whileHover={{ y: -5 }}
                  className="flex items-center gap-4 rounded-2xl border border-[#E9DFD4] bg-white p-5 shadow-sm transition-shadow hover:shadow-lg"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-[#EFE7DC]">
                    {creator.image ? (
                      <Image
                        src={creator.image}
                        alt={creator.name}
                        fill
                        unoptimized
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-xl font-bold text-[#80583F]">
                        {creator.name.charAt(0)}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-[var(--font-manrope)] font-bold text-[#38291F]">
                      {creator.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#958477]">
                      {creator.publishedProductCount} published products
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#80583F]">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      PixelMart Creator
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#DCCBB8] bg-white/70 p-10 text-center text-sm text-[#806F62]">
              Featured creators will appear here.
            </div>
          )}
        </div>
      </section>

      {/* WHY PIXELMART */}
      <section className="bg-[#38291F] px-5 py-20 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AC87]">
              The PixelMart difference
            </p>
            <h2 className="mt-3 font-[var(--font-manrope)] text-3xl font-extrabold sm:text-4xl">
              A marketplace built for creativity
            </h2>
            <p className="mt-4 leading-7 text-[#D2C3B5]">
              Everything you need to discover, purchase and sell digital
              products with confidence.
            </p>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Secure Purchases",
                description:
                  "A reliable marketplace experience designed to make purchasing easier and safer.",
              },
              {
                icon: Download,
                title: "Instant Downloads",
                description:
                  "Get access to your purchased digital products without waiting for delivery.",
              },
              {
                icon: Store,
                title: "Creator-Friendly",
                description:
                  "Give talented creators a place to showcase and sell their digital work.",
              },
              {
                icon: BadgeCheck,
                title: "Transparent Details",
                description:
                  "Explore product descriptions, pricing, ratings and creator information before buying.",
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-[#D4AC87]">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="mt-5 font-[var(--font-manrope)] text-lg font-bold">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#C8B8A9]">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="px-5 py-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Community feedback"
            title="What Customers Say"
            description="Hear from customers who have discovered digital products through PixelMart."
          />

          {customerReviews.length > 0 ? (
            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {customerReviews.slice(0, 4).map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </motion.div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#DCCBB8] bg-white/70 p-10 text-center text-sm text-[#806F62]">
              Customer reviews will appear here once products receive
              published reviews.
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white px-5 py-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A87952]">
              Simple and convenient
            </p>
            <h2 className="mt-3 font-[var(--font-manrope)] text-3xl font-extrabold text-[#38291F] sm:text-4xl">
              How PixelMart Works
            </h2>
            <p className="mt-4 leading-7 text-[#806F62]">
              Discover, purchase and enjoy digital products in just a few
              simple steps.
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            {[
              {
                number: "01",
                icon: Search,
                title: "Discover",
                description:
                  "Browse the marketplace and find digital products that match your needs.",
              },
              {
                number: "02",
                icon: ShoppingBag,
                title: "Purchase",
                description:
                  "Choose your favorite product and complete your purchase.",
              },
              {
                number: "03",
                icon: Download,
                title: "Download",
                description:
                  "Access your purchased digital products and start creating.",
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="relative text-center"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFE7DC] text-[#80583F]">
                    <Icon className="h-7 w-7" />
                  </div>
                  <p className="mt-5 text-xs font-extrabold tracking-widest text-[#B88962]">
                    STEP {step.number}
                  </p>
                  <h3 className="mt-2 font-[var(--font-manrope)] text-xl font-extrabold text-[#38291F]">
                    {step.title}
                  </h3>
                  <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-[#806F62]">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SELLER CTA */}
      <section className="px-5 py-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#DCCBB8] px-7 py-14 sm:px-14 lg:px-20">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#80583F]">
                For creative minds
              </p>
              <h2 className="mt-3 font-[var(--font-manrope)] text-3xl font-extrabold leading-tight text-[#38291F] sm:text-4xl">
                Turn your creativity into opportunity.
              </h2>
              <p className="mt-5 max-w-lg leading-8 text-[#6F5746]">
                Have digital products to share? Join PixelMart as a creator
                and bring your work to a community looking for fresh ideas.
              </p>
              <Link
                href="/become-a-seller"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#80583F] px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#63422F]"
              >
                Become a Seller <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex justify-center">
              <div className="flex h-48 w-48 items-center justify-center rounded-full border border-[#80583F]/20 bg-white/50 sm:h-60 sm:w-60">
                <div className="flex h-36 w-36 items-center justify-center rounded-full bg-[#80583F] shadow-xl sm:h-44 sm:w-44">
                  <Heart className="h-16 w-16 text-white sm:h-20 sm:w-20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-20 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center rounded-2xl border border-[#E9DFD4] bg-white px-6 py-12 text-center">
          <Zap className="h-8 w-8 text-[#B88962]" />
          <h2 className="mt-4 font-[var(--font-manrope)] text-2xl font-extrabold text-[#38291F] sm:text-3xl">
            Ready to find your next favorite?
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-7 text-[#806F62]">
            Explore digital products, discover talented creators and bring
            your ideas to life.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#80583F] px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#63422F]"
          >
            Explore the Marketplace <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
