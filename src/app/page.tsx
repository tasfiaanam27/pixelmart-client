import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  ShieldCheck,
  Sparkles,
  Store,
  Zap,
  Palette,
  LayoutTemplate,
  Code2,
  BookOpen,
  Presentation,
  Layers3,
  Search,
  Star,
} from "lucide-react";

const categories = [
  { name: "Website Templates", count: "120+ products", icon: LayoutTemplate },
  { name: "UI Kits", count: "85+ products", icon: Layers3 },
  { name: "Graphics & Illustrations", count: "200+ products", icon: Palette },
  { name: "Source Code", count: "90+ products", icon: Code2 },
  { name: "E-books", count: "65+ products", icon: BookOpen },
  { name: "Presentation Templates", count: "110+ products", icon: Presentation },
];

const featuredProducts = [
  {
    name: "Atelier Editorial UI Kit",
    category: "UI Kits",
    price: "$29",
    oldPrice: "$39",
    rating: "4.9",
    image: "image_4.png",
    seller: "Maya Lin",
    discount: "25% OFF",
  },
  {
    name: "Monolith Studio Portfolio",
    category: "Website Templates",
    price: "$34",
    rating: "4.8",
    image: "image_5.png",
    seller: "David Thorne",
  },
  {
    name: "Commerce Core Starter Kit",
    category: "Source Code",
    price: "$49",
    oldPrice: "$62",
    rating: "5.0",
    image: "image_6.png",
    seller: "Marcus Bennett",
    discount: "20% OFF",
  },
  {
    name: "Botanical Line Art Bundle",
    category: "Graphics & Illustrations",
    price: "$18",
    rating: "4.9",
    image: "image_1.png",
    seller: "Clara Vance",
  },
  {
    name: "Design Systems Field Guide",
    category: "E-books",
    price: "$22",
    rating: "4.7",
    image: "image_7.png",
    seller: "Hannah Cho",
  },
  {
    name: "Editorial Pitch Deck Pro",
    category: "Presentation Templates",
    price: "$25",
    oldPrice: "$36",
    rating: "4.9",
    image: "image_3.png",
    seller: "Sofia Alvarez",
    discount: "30% OFF",
  },
];

const trendingProducts = [
  {
    name: "Chroma 3D Shape Collection",
    category: "Graphics",
    price: "$16",
    rating: "4.9",
    image: "image_8.png",
  },
  {
    name: "MetricFlow SaaS Dashboard UI",
    category: "UI Kits",
    price: "$39",
    rating: "5.0",
    image: "image_9.png",
  },
  {
    name: "Kanso Geometric Icon Set",
    category: "Graphics",
    price: "$12",
    rating: "4.8",
    image: "image_10.png",
  },
  {
    name: "Warm Editorial Token Kit",
    category: "Design Resources",
    price: "$21",
    rating: "4.9",
    image: "image_11.png",
  },
];

const creators = [
  {
    name: "Maya Lin",
    role: "UI/UX Designer",
    image: "image_12.png",
    products: "24 products",
  },
  {
    name: "David Thorne",
    role: "Web Developer",
    image: "image_13.png",
    products: "18 products",
  },
  {
    name: "Clara Vance",
    role: "Illustrator",
    image: "image_14.png",
    products: "32 products",
  },
];

const benefits = [
  {
    icon: ShieldCheck,
    title: "Secure Purchases",
    description:
      "Shop confidently with secure payment processing and verified transactions.",
  },
  {
    icon: Download,
    title: "Instant Downloads",
    description:
      "Get immediate access to your digital products as soon as your purchase is complete.",
  },
  {
    icon: Store,
    title: "Creator-Friendly",
    description:
      "A platform built to help independent creators share their work and grow.",
  },
  {
    icon: Sparkles,
    title: "Quality Discoveries",
    description:
      "Explore thoughtfully selected digital resources made by talented creators.",
  },
];

const testimonials = [
  {
    quote:
      "PixelMart has become my go-to place for finding beautifully designed resources. Everything feels thoughtfully curated.",
    name: "Hannah Cho",
    role: "Product Designer",
    image: "image_15.png",
  },
  {
    quote:
      "Selling my templates here has been such a smooth experience. I can focus on creating while PixelMart handles the marketplace.",
    name: "Marcus Bennett",
    role: "Independent Creator",
    image: "image_16.png",
  },
  {
    quote:
      "I found exactly what I needed for my project. The quality and variety of digital products are genuinely impressive.",
    name: "Sofia Alvarez",
    role: "Creative Entrepreneur",
    image: "image_17.png",
  },
];

export default function Home() {
  return (
    <main className="flex-1 bg-[#F8F5F0] text-[#38291F]">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_1.05fr] lg:px-10 lg:py-24">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#DCCBB8] bg-[#EFE7DC] px-4 py-2 text-xs font-bold uppercase tracking-[0.13em] text-[#80583F]">
              <Sparkles size={14} />
              Create. Discover. Inspire.
            </div>

            <h1 className="max-w-[650px] font-[family-name:var(--font-manrope)] text-[43px] font-extrabold leading-[1.12] tracking-[-0.045em] sm:text-5xl lg:text-[62px]">
              Discover Digital Assets That{" "}
              <span className="text-[#A4775A]">
                Bring Ideas to Life.
              </span>
            </h1>

            <p className="mt-6 max-w-[540px] text-base leading-8 text-[#806F61] sm:text-lg">
              Explore a world of creative digital products made by talented
              creators. Find the tools, templates, and inspiration to bring
              your next big idea to life.
            </p>

            <form
              action="/explore"
              method="GET"
              className="mt-8 flex max-w-[560px] items-center rounded-full border border-[#E5DACE] bg-white p-2 shadow-[0_8px_30px_rgba(56,41,31,0.06)] focus-within:border-[#B88962]"
            >
              <Search className="ml-3 shrink-0 text-[#A4775A]" size={21} />
              <input
                type="search"
                name="q"
                placeholder="What are you looking for?"
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-[#38291F] outline-none placeholder:text-[#A99B8D]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[#80583F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#68452F] sm:px-6"
              >
                Search
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-[#806F61]">
              <span className="mr-1 font-semibold">Popular:</span>
              {["UI Kits", "Templates", "Graphics", "E-books"].map((item) => (
                <Link
                  key={item}
                  href={`/explore?category=${encodeURIComponent(item)}`}
                  className="rounded-full border border-[#E5DACE] bg-white/70 px-3 py-1.5 transition hover:border-[#B88962] hover:bg-[#EFE7DC]"
                >
                  {item}
                </Link>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-[#80583F] px-7 py-3.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#68452F]"
              >
                Explore Products <ArrowRight size={17} />
              </Link>

              <Link
                href="/become-a-seller"
                className="inline-flex items-center gap-2 rounded-full border border-[#DCCBB8] bg-white px-7 py-3.5 text-sm font-bold text-[#80583F] transition hover:bg-[#EFE7DC]"
              >
                Become a Seller <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-5 border-t border-[#E5DACE] pt-7">
              <div>
                <p className="font-[family-name:var(--font-manrope)] text-2xl font-extrabold">
                  1,200+
                </p>
                <p className="mt-1 text-xs text-[#806F61]">
                  Digital products
                </p>
              </div>

              <div className="h-9 w-px bg-[#DCCBB8]" />

              <div>
                <p className="font-[family-name:var(--font-manrope)] text-2xl font-extrabold">
                  350+
                </p>
                <p className="mt-1 text-xs text-[#806F61]">
                  Creative sellers
                </p>
              </div>

              <div className="h-9 w-px bg-[#DCCBB8]" />

              <div>
                <p className="font-[family-name:var(--font-manrope)] text-2xl font-extrabold">
                  4.9/5
                </p>
                <p className="mt-1 text-xs text-[#806F61]">
                  Customer rating
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[650px]">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#DCCBB8]/60 blur-3xl" />
            <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-[#B88962]/20 blur-3xl" />

            <div className="relative overflow-hidden rounded-[26px] border border-[#E5DACE] bg-white p-2 shadow-[0_25px_70px_rgba(56,41,31,0.12)]">
              <Image
                src="/pixelmart/homepage/hero-dashboard.png"
                alt="PixelMart digital marketplace preview"
                width={1200}
                height={900}
                priority
                className="h-auto w-full rounded-[19px]"
              />
            </div>

            <div className="absolute -bottom-6 -left-5 hidden items-center gap-3 rounded-2xl border border-[#E5DACE] bg-white p-4 shadow-xl sm:flex">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFE7DC] text-[#80583F]">
                <Download size={21} />
              </span>
              <div>
                <p className="text-sm font-bold">Instant Downloads</p>
                <p className="mt-0.5 text-xs text-[#806F61]">
                  Your files, ready right away
                </p>
              </div>
              <Check className="ml-2 text-[#6C8B62]" size={19} />
            </div>

            <div className="absolute -right-3 top-8 hidden rounded-2xl border border-[#E5DACE] bg-white px-4 py-3 shadow-xl sm:block">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Star
                  size={15}
                  className="fill-[#D5A34D] text-[#D5A34D]"
                />
                4.9/5
              </div>
              <p className="mt-1 text-[11px] text-[#806F61]">
                Loved by creators
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="border-y border-[#E5DACE] bg-white/60 py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A4775A]">
                Explore the marketplace
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-manrope)] text-3xl font-extrabold tracking-tight sm:text-4xl">
                Find Your Creative Starting Point
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#806F61]">
                Browse resources for every idea, project, and creative journey.
              </p>
            </div>

            <Link
              href="/explore"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#80583F] hover:text-[#A4775A]"
            >
              View all categories <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <Link
                  key={category.name}
                  href={`/explore?category=${encodeURIComponent(category.name)}`}
                  className="group rounded-2xl border border-[#E5DACE] bg-white p-4 transition duration-200 hover:-translate-y-1 hover:border-[#B88962] hover:shadow-lg sm:p-5"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFE7DC] text-[#80583F] transition group-hover:bg-[#80583F] group-hover:text-white">
                    <Icon size={22} />
                  </span>

                  <h3 className="mt-5 text-sm font-bold leading-5">
                    {category.name}
                  </h3>
                  <p className="mt-2 text-xs text-[#958477]">
                    {category.count}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A4775A]">
                Curated for you
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-manrope)] text-3xl font-extrabold tracking-tight sm:text-4xl">
                Handpicked for You
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#806F61]">
                Discover standout resources selected for their creativity and
                quality.
              </p>
            </div>

            <Link
              href="/explore"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#80583F] hover:text-[#A4775A]"
            >
              Explore all products <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <article
                key={product.name}
                className="group overflow-hidden rounded-2xl border border-[#E5DACE] bg-white p-3 shadow-[0_2px_8px_rgba(56,41,31,0.03)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(56,41,31,0.09)]"
              >
                <Link
                  href="/explore"
                  className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-[#EFE7DC]"
                >
                  <Image
                    src={`/pixelmart/homepage/${product.image}`}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />

                  {product.discount && (
                    <span className="absolute right-3 top-3 rounded-full bg-[#80583F] px-3 py-1.5 text-[10px] font-bold tracking-wide text-white">
                      {product.discount}
                    </span>
                  )}
                </Link>

                <div className="px-2 pb-2 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#A4775A]">
                      {product.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#806F61]">
                      <Star
                        size={13}
                        className="fill-[#D5A34D] text-[#D5A34D]"
                      />
                      {product.rating}
                    </span>
                  </div>

                  <Link href="/explore">
                    <h3 className="mt-2 font-[family-name:var(--font-manrope)] text-base font-bold transition group-hover:text-[#80583F]">
                      {product.name}
                    </h3>
                  </Link>

                  <p className="mt-1 text-xs text-[#958477]">
                    by {product.seller}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F0EAE3] pt-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-extrabold">
                        {product.price}
                      </span>
                      {product.oldPrice && (
                        <span className="text-xs text-[#A99B8D] line-through">
                          {product.oldPrice}
                        </span>
                      )}
                    </div>

                    <Link
                      href="/explore"
                      className="inline-flex items-center gap-1 rounded-full bg-[#EFE7DC] px-3 py-2 text-xs font-bold text-[#80583F] transition hover:bg-[#80583F] hover:text-white sm:px-4"
                    >
                      View product <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="bg-[#EFE7DC]/70 py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A4775A]">
                Popular right now
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-manrope)] text-3xl font-extrabold tracking-tight sm:text-4xl">
                Trending Right Now
              </h2>
              <p className="mt-3 text-sm text-[#806F61]">
                See what the creative community is loving this week.
              </p>
            </div>

            <Link
              href="/explore?sort=popular"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#80583F] hover:text-[#A4775A]"
            >
              See what&apos;s trending <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {trendingProducts.map((product, index) => (
              <Link
                href="/explore"
                key={product.name}
                className="group overflow-hidden rounded-2xl border border-[#E5DACE] bg-white p-3 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#EFE7DC]">
                  <Image
                    src={`/pixelmart/homepage/${product.image}`}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#80583F] shadow">
                    {index + 1}
                  </span>
                </div>

                <div className="px-2 pb-2 pt-4">
                  <p className="text-xs font-semibold text-[#A4775A]">
                    {product.category}
                  </p>
                  <h3 className="mt-2 font-[family-name:var(--font-manrope)] text-sm font-bold">
                    {product.name}
                  </h3>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-extrabold">{product.price}</span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#806F61]">
                      <Star
                        size={13}
                        className="fill-[#D5A34D] text-[#D5A34D]"
                      />
                      {product.rating}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Creators */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A4775A]">
              The people behind the products
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-manrope)] text-3xl font-extrabold tracking-tight sm:text-4xl">
              Meet the Creators Behind the Work
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#806F61]">
              Every great digital product starts with a creative mind. Meet
              some of the talented people sharing their work on PixelMart.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {creators.map((creator) => (
              <div
                key={creator.name}
                className="flex items-center gap-4 rounded-2xl border border-[#E5DACE] bg-white p-5 transition hover:border-[#B88962] hover:shadow-md sm:p-6"
              >
                <Image
                  src={`/pixelmart/homepage/${creator.image}`}
                  alt={creator.name}
                  width={72}
                  height={72}
                  className="h-[72px] w-[72px] shrink-0 rounded-full border-2 border-[#EFE7DC] object-cover"
                />

                <div className="min-w-0">
                  <h3 className="font-[family-name:var(--font-manrope)] font-extrabold">
                    {creator.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#806F61]">
                    {creator.role}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[#A4775A]">
                    {creator.products}
                  </p>
                </div>

                <ArrowUpRight
                  size={18}
                  className="ml-auto shrink-0 text-[#A4775A]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why PixelMart */}
      <section className="border-y border-[#E5DACE] bg-white/70 py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="mx-auto mb-11 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A4775A]">
              The PixelMart difference
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-manrope)] text-3xl font-extrabold tracking-tight sm:text-4xl">
              A Better Way to Discover Digital Products
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#806F61]">
              We make it easier for buyers to find great resources and for
              creators to share what they do best.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div key={benefit.title} className="text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE7DC] text-[#80583F]">
                    <Icon size={25} />
                  </span>
                  <h3 className="mt-5 font-[family-name:var(--font-manrope)] text-base font-extrabold">
                    {benefit.title}
                  </h3>
                  <p className="mx-auto mt-2 max-w-[260px] text-sm leading-6 text-[#806F61]">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A4775A]">
              Kind words from our community
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-manrope)] text-3xl font-extrabold tracking-tight sm:text-4xl">
              What Our Customers Say
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <article
                key={testimonial.name}
                className="rounded-2xl border border-[#E5DACE] bg-white p-6 shadow-[0_2px_10px_rgba(56,41,31,0.03)] sm:p-7"
              >
                <div className="flex gap-1 text-[#D5A34D]">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} size={15} className="fill-current" />
                  ))}
                </div>

                <p className="mt-5 min-h-[112px] text-sm leading-7 text-[#66574B]">
                  “{testimonial.quote}”
                </p>

                <div className="mt-6 flex items-center gap-3 border-t border-[#F0EAE3] pt-5">
                  <Image
                    src={`/pixelmart/homepage/${testimonial.image}`}
                    alt={testimonial.name}
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold">{testimonial.name}</p>
                    <p className="mt-0.5 text-xs text-[#958477]">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#EFE7DC]/70 py-16 sm:py-20">
        <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
          <div className="mb-12 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A4775A]">
              Simple from start to finish
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-manrope)] text-3xl font-extrabold tracking-tight sm:text-4xl">
              How PixelMart Works
            </h2>
            <p className="mt-3 text-sm text-[#806F61]">
              Your next favorite digital resource is just three steps away.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                number: "01",
                icon: Search,
                title: "Discover",
                description:
                  "Explore categories and find digital products that match your needs.",
              },
              {
                number: "02",
                icon: Zap,
                title: "Purchase",
                description:
                  "Complete your purchase through a simple and secure checkout.",
              },
              {
                number: "03",
                icon: Download,
                title: "Download",
                description:
                  "Access your purchased files and start creating right away.",
              },
            ].map((step) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#80583F] text-white shadow-lg">
                    <Icon size={27} />
                  </div>
                  <p className="mt-5 text-xs font-extrabold tracking-[0.16em] text-[#A4775A]">
                    STEP {step.number}
                  </p>
                  <h3 className="mt-2 font-[family-name:var(--font-manrope)] text-xl font-extrabold">
                    {step.title}
                  </h3>
                  <p className="mx-auto mt-3 max-w-[280px] text-sm leading-7 text-[#806F61]">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Seller CTA */}
      <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[28px] bg-[#38291F] px-7 py-14 text-center text-white sm:px-12 sm:py-20">
          <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[#80583F]/50 blur-3xl" />
          <div className="absolute -bottom-28 -right-10 h-80 w-80 rounded-full bg-[#B88962]/25 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-[#E8C9A9]">
              <Store size={26} />
            </span>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.17em] text-[#DCCBB8]">
              For creators and makers
            </p>

            <h2 className="mt-4 font-[family-name:var(--font-manrope)] text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Your Creativity Deserves an Audience.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#DCCBB8] sm:text-base">
              Turn your creativity into opportunity. Share your digital
              products, connect with customers, and grow your creative business
              with PixelMart.
            </p>

            <Link
              href="/become-a-seller"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#DCCBB8] px-8 py-4 text-sm font-extrabold text-[#38291F] transition hover:-translate-y-0.5 hover:bg-white"
            >
              Start Selling Today <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
