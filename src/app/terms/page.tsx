import Link from "next/link";
import {
  FileText,
  UserCheck,
  ShoppingBag,
  Store,
  Download,
  ShieldAlert,
  Mail,
} from "lucide-react";

const sections = [
  {
    icon: UserCheck,
    title: "Accounts and Eligibility",
    paragraphs: [
      "You must provide accurate information when creating a PixelMart account and keep your account details up to date.",
      "You are responsible for maintaining the confidentiality of your login credentials and for activity performed through your account.",
      "PixelMart supports Buyer, Seller, and Admin roles. Seller and Admin permissions are subject to platform approval and authorization.",
    ],
  },
  {
    icon: ShoppingBag,
    title: "Purchases and Payments",
    paragraphs: [
      "Buyers may purchase digital products listed on PixelMart using the available checkout process.",
      "Payments are processed through Stripe or other payment services made available by the platform.",
      "Prices and product information are displayed on the relevant product pages. Buyers should review product descriptions and file details before purchasing.",
    ],
  },
  {
    icon: Download,
    title: "Digital Products and Downloads",
    paragraphs: [
      "Purchased digital products are intended to be accessed through the buyer's account or the download mechanism provided by PixelMart.",
      "Buyers are responsible for reviewing product compatibility, file formats, and descriptions before making a purchase.",
      "Purchased files must not be redistributed, resold, or shared in violation of the product creator's rights or applicable licensing terms.",
    ],
  },
  {
    icon: Store,
    title: "Seller Responsibilities",
    paragraphs: [
      "Users must receive seller approval before accessing seller-only marketplace functionality.",
      "Sellers are responsible for ensuring that uploaded products are accurate, lawful, and that they have the rights necessary to distribute them.",
      "Sellers must provide clear descriptions, appropriate previews, and accurate information about their digital products.",
      "Sellers must not upload malicious files, infringing content, misleading listings, or content that violates applicable law.",
    ],
  },
  {
    icon: ShieldAlert,
    title: "Prohibited Activities",
    paragraphs: [
      "Users must not attempt to access another user's account or private information.",
      "Users must not manipulate platform requests, bypass role restrictions, or interfere with the security or operation of PixelMart.",
      "Users must not use PixelMart to distribute unlawful, harmful, fraudulent, or unauthorized content.",
      "PixelMart may restrict or suspend accounts involved in misuse of the platform, subject to applicable requirements.",
    ],
  },
  {
    icon: FileText,
    title: "Intellectual Property and Platform Changes",
    paragraphs: [
      "Creators retain responsibility for the intellectual property rights associated with the products they publish.",
      "PixelMart's branding, interface, and platform materials may not be copied or used without authorization.",
      "Features, availability, and platform functionality may change as PixelMart develops.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="flex-1 bg-[#F8F5F0] text-[#38291F]">
      <section className="border-b border-[#E5DACE] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-[1000px] px-5 py-16 sm:px-8 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#DCCBB8] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#80583F]">
            <FileText size={14} />
            Marketplace guidelines
          </span>
          <h1 className="mt-6 font-[family-name:var(--font-manrope)] text-4xl font-extrabold tracking-tight sm:text-5xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-[#806F61]">
            These terms describe the basic conditions for accessing and using
            PixelMart as a buyer or seller.
          </p>
          <p className="mt-4 text-xs text-[#958477]">
            Last updated: January 1, 2027
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 py-14 sm:px-8 sm:py-16">
        <div className="rounded-2xl border border-[#E5DACE] bg-white p-6 sm:p-8">
          <h2 className="font-[family-name:var(--font-manrope)] text-xl font-extrabold">
            1. Agreement to These Terms
          </h2>
          <p className="mt-4 text-sm leading-8 text-[#806F61]">
            By accessing or using PixelMart, you agree to follow these Terms
            &amp; Conditions and applicable laws. If you do not agree with
            these terms, you should not use the platform.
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
                    {index + 2}. {section.title}
                  </h2>
                </div>
                <div className="mt-5 space-y-3 text-sm leading-8 text-[#806F61]">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-[#E5DACE] bg-white p-6 sm:p-8">
          <h2 className="font-[family-name:var(--font-manrope)] text-lg font-extrabold">
            Changes and Contact
          </h2>
          <p className="mt-3 text-sm leading-8 text-[#806F61]">
            PixelMart may revise these terms as the platform evolves. Updated
            terms will be published on this page. Continued use of the
            marketplace after an update means you acknowledge the revised
            terms.
          </p>
          <p className="mt-3 text-sm leading-8 text-[#806F61]">
            These terms are intended as a general platform policy and do not
            replace applicable laws or professional legal advice.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#EFE7DC] p-6">
          <div>
            <h2 className="font-[family-name:var(--font-manrope)] font-extrabold">
              Need clarification?
            </h2>
            <p className="mt-1 text-sm text-[#806F61]">
              Get in touch with the PixelMart team.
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