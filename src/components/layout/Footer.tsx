import Link from "next/link";
import {
  Layers,
  Mail,
  Globe,
  Users,
  BriefcaseBusiness,
} from "lucide-react";

const footerGroups = [
  {
    title: "Marketplace",
    links: [
      { label: "Explore Products", href: "/explore" },
      { label: "Trending Products", href: "/explore?sort=popular" },
      { label: "Become a Seller", href: "/become-a-seller" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Terms & Conditions", href: "/terms" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Get in Touch", href: "/contact" },
    ],
  },
];

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/",
    icon: Globe,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/",
    icon: Users,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
    icon: BriefcaseBusiness,
  },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E5DACE] bg-white">
      <div className="mx-auto max-w-[1600px] px-5 pb-8 pt-12 sm:px-8 sm:pt-14 lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12">

          {/* Brand and Description */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#80583F] text-white">
                <Layers size={22} />
              </span>

              <span className="font-[family-name:var(--font-manrope)] text-[22px] font-extrabold tracking-tight text-[#38291F]">
                Pixel<span className="text-[#A4775A]">Mart</span>
              </span>
            </Link>

            <p className="mt-5 max-w-[320px] text-sm leading-7 text-[#806F61]">
              A creative marketplace for discovering, buying, and selling
              digital products. Create. Discover. Inspire.
            </p>

            {/* Contact */}
            <div className="mt-5">
              <a
                href="mailto:hello@pixelmart.com"
                className="inline-flex items-center gap-2 text-sm text-[#806F61] transition-colors hover:text-[#80583F]"
              >
                <Mail size={16} />
                hello@pixelmart.com
              </a>
            </div>

            {/* Social Links */}
            <div className="mt-5 flex items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DACE] text-[#80583F] transition-colors hover:border-[#80583F] hover:bg-[#80583F] hover:text-white"
                  >
                    <Icon size={17} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Footer Navigation */}
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="font-[family-name:var(--font-manrope)] text-sm font-extrabold text-[#38291F]">
                {group.title}
              </h3>

              <div className="mt-5 flex flex-col items-start gap-3">
                {group.links.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-sm text-[#806F61] transition-colors hover:text-[#80583F]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Copyright */}
        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[#E5DACE] pt-7 text-xs text-[#958477] sm:flex-row sm:items-center">
          <p>© 2026 PixelMart. All rights reserved.</p>
          <p>Made for people who love to create.</p>
        </div>
      </div>
    </footer>
  );
}

