import Link from "next/link";
import { ShieldCheck, Lock, User, Database, Mail } from "lucide-react";

const sections = [
  {
    icon: Database,
    title: "Information We Collect",
    content: [
      "Account information such as your name, email address, and profile photo.",
      "Information related to your seller profile and submitted seller applications.",
      "Marketplace activity such as product listings, purchases, reviews, and order records.",
      "Technical information necessary to operate and protect the platform.",
    ],
  },
  {
    icon: User,
    title: "How We Use Your Information",
    content: [
      "To create and manage your PixelMart account.",
      "To process purchases and provide access to purchased digital products.",
      "To support sellers in managing their products and marketplace activity.",
      "To communicate important account, order, and platform information.",
      "To maintain platform security and prevent misuse.",
    ],
  },
  {
    icon: Lock,
    title: "Payments and Security",
    content: [
      "Payments are processed through Stripe.",
      "PixelMart does not intend to store your full payment card details on its own servers.",
      "We use appropriate technical and organizational measures to help protect account and marketplace information.",
      "No online service can guarantee absolute security.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Sharing and Data Retention",
    content: [
      "Information may be processed by service providers required to operate PixelMart, such as authentication, hosting, database, and payment providers.",
      "Information may be disclosed where required by applicable law or to protect the platform and its users.",
      "We retain information for as long as reasonably necessary to operate the service and meet legitimate record-keeping requirements.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="flex-1 bg-[#F8F5F0] text-[#38291F]">
      <section className="border-b border-[#E5DACE] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-[1000px] px-5 py-16 sm:px-8 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#DCCBB8] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#80583F]">
            <ShieldCheck size={14} />
            Your privacy matters
          </span>
          <h1 className="mt-6 font-[family-name:var(--font-manrope)] text-4xl font-extrabold tracking-tight sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-[#806F61]">
            This policy explains how PixelMart collects, uses, and protects
            information when you use our digital marketplace.
          </p>
          <p className="mt-4 text-xs text-[#958477]">
            Last updated: January 1, 2027
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 py-14 sm:px-8 sm:py-16">
        <div className="rounded-2xl border border-[#E5DACE] bg-white p-6 sm:p-8">
          <h2 className="font-[family-name:var(--font-manrope)] text-xl font-extrabold">
            Introduction
          </h2>
          <p className="mt-4 text-sm leading-8 text-[#806F61]">
            PixelMart is a digital marketplace where buyers can discover and
            purchase downloadable creative resources and independent creators
            can publish and sell digital products. By using PixelMart, you
            acknowledge that information is handled as described in this
            policy.
          </p>
        </div>

        <div className="mt-6 space-y-5">
          {sections.map((section, index) => {
            const Icon = section.icon;
            return (
              <article
                key={section.title}
                className="rounded-2xl border border-[#E5DACE] bg-white p-6 sm:p-8"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFE7DC] text-[#80583F]">
                    <Icon size={21} />
                  </span>
                  <h2 className="font-[family-name:var(--font-manrope)] text-lg font-extrabold">
                    {index + 1}. {section.title}
                  </h2>
                </div>
                <ul className="mt-5 space-y-3 pl-5 text-sm leading-7 text-[#806F61]">
                  {section.content.map((item) => (
                    <li key={item} className="list-disc">
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-[#E5DACE] bg-white p-6 sm:p-8">
          <h2 className="font-[family-name:var(--font-manrope)] text-lg font-extrabold">
            Your Choices
          </h2>
          <p className="mt-3 text-sm leading-8 text-[#806F61]">
            You are responsible for keeping your account credentials secure.
            You should provide accurate account information and contact the
            PixelMart team if you believe your account has been accessed
            without permission.
          </p>
          <p className="mt-5 text-sm leading-8 text-[#806F61]">
            We may update this policy as the marketplace evolves. Any updated
            version will be published on this page.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#EFE7DC] p-6">
          <div>
            <h2 className="font-[family-name:var(--font-manrope)] font-extrabold">
              Questions about privacy?
            </h2>
            <p className="mt-1 text-sm text-[#806F61]">
              Visit our contact page for assistance.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-[#80583F] px-5 py-3 text-sm font-bold text-white hover:bg-[#68452F]"
          >
            <Mail size={16} /> Contact Us
          </Link>
        </div>
      </section>
    </main>
  );
}