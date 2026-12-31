import Link from "next/link";
import {
  Mail,
  MessageCircle,
  HelpCircle,
  ArrowRight,
  Headphones,
} from "lucide-react";

const topics = [
  {
    icon: ShoppingBagIcon,
    title: "Order and Purchases",
    description:
      "Questions about purchasing digital products or accessing your downloads.",
  },
  {
    icon: Store,
    title: "Seller Support",
    description:
      "Need help with your seller application or managing your digital products?",
  },
  {
    icon: UserRound,
    title: "Account Assistance",
    description:
      "Help with your account, profile, or marketplace experience.",
  },
];

function ShoppingBagIcon({ size = 22 }: { size?: number }) {
  return <MessageCircle size={size} />;
}

function Store({ size = 22 }: { size?: number }) {
  return <Headphones size={size} />;
}

function UserRound({ size = 22 }: { size?: number }) {
  return <HelpCircle size={size} />;
}

export default function ContactPage() {
  return (
    <main className="flex-1 bg-[#F8F5F0] text-[#38291F]">
      <section className="border-b border-[#E5DACE] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-[1000px] px-5 py-20 text-center sm:px-8 sm:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#DCCBB8] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#80583F]">
            <MessageCircle size={14} />
            We're here to help
          </span>
          <h1 className="mt-7 font-[family-name:var(--font-manrope)] text-4xl font-extrabold tracking-tight sm:text-5xl">
            Let's Start a
            <span className="text-[#A4775A]"> Conversation.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[#806F61]">
            Have a question about PixelMart? Need assistance with a purchase
            or your seller account? Explore the support topics below.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-5 md:grid-cols-3">
          {topics.map((topic) => {
            const Icon = topic.icon;
            return (
              <article
                key={topic.title}
                className="rounded-2xl border border-[#E5DACE] bg-white p-7"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFE7DC] text-[#80583F]">
                  <Icon size={23} />
                </span>
                <h2 className="mt-5 font-[family-name:var(--font-manrope)] text-lg font-extrabold">
                  {topic.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#806F61]">
                  {topic.description}
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-12 overflow-hidden rounded-[26px] bg-[#38291F] p-8 text-white sm:p-12">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-[#E8C9A9]">
                <Mail size={24} />
              </span>
              <h2 className="mt-6 font-[family-name:var(--font-manrope)] text-2xl font-extrabold sm:text-3xl">
                Need to get in touch?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-[#DCCBB8]">
                For assistance, please use the contact information provided
                by the PixelMart team. Include relevant order or account
                details in your message, but never send your password or
                payment credentials.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#DCCBB8] px-6 py-3.5 text-sm font-bold text-[#38291F] transition hover:bg-white"
            >
              Back to Home <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}