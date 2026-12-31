import Link from "next/link";
import {
  Sparkles,
  Heart,
  Users,
  Lightbulb,
  ShieldCheck,
  ArrowRight,
  Store,
  Download,
} from "lucide-react";

const values = [
  {
    icon: Sparkles,
    title: "Creativity First",
    description:
      "We believe great ideas deserve great resources. PixelMart brings creative digital products together in one place.",
  },
  {
    icon: Users,
    title: "Creator Community",
    description:
      "We give independent creators a platform to share their work, reach customers, and grow their businesses.",
  },
  {
    icon: ShieldCheck,
    title: "Trust and Quality",
    description:
      "We aim to make discovering and purchasing digital resources a clear, secure, and enjoyable experience.",
  },
  {
    icon: Heart,
    title: "Built for Everyone",
    description:
      "Whether you are a designer, developer, student, or business owner, there is something to inspire your next project.",
  },
];

export default function AboutPage() {
  return (
    <main className="flex-1 bg-[#F8F5F0] text-[#38291F]">
      <section className="relative overflow-hidden border-b border-[#E5DACE]">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#DCCBB8]/50 blur-3xl" />
        <div className="relative mx-auto max-w-[1100px] px-5 py-20 text-center sm:px-8 sm:py-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#DCCBB8] bg-[#EFE7DC] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#80583F]">
            <Sparkles size={14} />
            Get to know us
          </span>

          <h1 className="mx-auto mt-7 max-w-3xl font-[family-name:var(--font-manrope)] text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            A Marketplace Where
            <span className="text-[#A4775A]"> Creativity Comes Together.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#806F61] sm:text-lg">
            PixelMart is a digital marketplace created to connect talented
            creators with people looking for quality digital resources.
            Discover inspiration, find useful tools, and share what you create.
          </p>

          <Link
            href="/explore"
            className="mt-9 inline-flex items-center gap-2 rounded-full bg-[#80583F] px-7 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#68452F]"
          >
            Explore Marketplace <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:px-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A4775A]">
            Our story
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-manrope)] text-3xl font-extrabold leading-tight sm:text-4xl">
            Ideas deserve the right tools to become reality.
          </h2>
          <p className="mt-6 text-sm leading-8 text-[#806F61]">
            Finding the right digital resource can make a meaningful
            difference in any creative project. PixelMart brings together
            website templates, UI kits, source-code packages, graphics,
            illustrations, e-books, and presentation templates.
          </p>
          <p className="mt-4 text-sm leading-8 text-[#806F61]">
            Our marketplace is designed for both sides of the creative
            journey: buyers who want useful, inspiring resources and
            independent creators who want to share and sell their work.
          </p>
        </div>

        <div className="rounded-[28px] bg-[#38291F] p-8 text-white sm:p-10">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#E8C9A9]">
            <Lightbulb size={28} />
          </span>
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-[#DCCBB8]">
            Our purpose
          </p>
          <h3 className="mt-4 font-[family-name:var(--font-manrope)] text-3xl font-extrabold leading-tight">
            Create. Discover. Inspire.
          </h3>
          <p className="mt-5 text-sm leading-8 text-[#DCCBB8]">
            We want to make digital creativity more accessible by connecting
            great resources with the people who need them and helping
            independent creators find an audience for their work.
          </p>
        </div>
      </section>

      <section className="border-y border-[#E5DACE] bg-white/70 py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-10">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A4775A]">
              What matters to us
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-manrope)] text-3xl font-extrabold sm:text-4xl">
              The Values Behind PixelMart
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#806F61]">
              The principles that shape the experience we want to create.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <article
                  key={value.title}
                  className="rounded-2xl border border-[#E5DACE] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFE7DC] text-[#80583F]">
                    <Icon size={23} />
                  </span>
                  <h3 className="mt-5 font-[family-name:var(--font-manrope)] text-lg font-extrabold">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#806F61]">
                    {value.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 py-16 text-center sm:px-8 sm:py-20">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE7DC] text-[#80583F]">
          <Store size={26} />
        </span>
        <h2 className="mt-6 font-[family-name:var(--font-manrope)] text-3xl font-extrabold sm:text-4xl">
          Have Something Creative to Share?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#806F61]">
          Join PixelMart as a creator and bring your digital products to a
          community of people looking for inspiration.
        </p>
        <Link
          href="/become-a-seller"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#80583F] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#68452F]"
        >
          Become a Seller <ArrowRight size={17} />
        </Link>
      </section>
    </main>
  );
}