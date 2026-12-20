"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, Search, ShoppingBag, X } from "lucide-react";

const navigation = [
  { label: "Shop all", href: "/collections" },
  { label: "Made to measure", href: "/auth/register" },
  { label: "Our story", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const navLinkClass = "relative py-2 text-[9px] uppercase tracking-[0.17em] text-[#33352f] transition-colors hover:text-[#89734d] after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 12);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <>
      <div className="bg-[#171916] px-4 py-2.5 text-center text-[9px] uppercase tracking-[0.2em] text-white/80">
        Considered Nigerian style · Made with care in Jos
      </div>
      <header
        id="top"
        className={`sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ${
          scrolled
            ? "border-[#171916]/10 bg-white/80 shadow-[0_5px_24px_rgba(23,25,22,0.05)] backdrop-blur-xl"
            : "border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-10 lg:px-16">
          <Link href="/" aria-label="SALBA FITS home" className="flex items-center gap-3">
            <Image src="/logo.jpg" alt="" width={42} height={42} className="rounded-full" />
            <span className="text-[12px] font-semibold tracking-[0.26em] text-[#171916]">SALBA FITS</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
            {navigation.map((item) => <Link key={item.href} href={item.href} className={navLinkClass}>{item.label}</Link>)}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link href="/collections#shop-the-collection" aria-label="Browse the collection" className="group grid h-10 w-10 place-items-center text-[#33352f] hover:text-[#89734d]">
              <Search className="h-[17px] w-[17px] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-8deg]" strokeWidth={1.5} />
            </Link>
            <Link href="/auth/register" aria-label="Start an order" className="group grid h-10 w-10 place-items-center text-[#33352f] hover:text-[#89734d]">
              <ShoppingBag className="h-[17px] w-[17px] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" strokeWidth={1.5} />
            </Link>
            <Link href="/auth/login" className="ml-1 hidden items-center gap-2 border border-[#171916]/20 px-4 py-3 text-[9px] uppercase tracking-[0.16em] text-[#171916] transition-colors hover:border-[#171916] sm:inline-flex">Account <ArrowRight className="h-3.5 w-3.5" /></Link>
            <details className="group relative ml-1 lg:hidden">
              <summary aria-label="Open navigation" className="grid h-10 w-10 cursor-pointer list-none place-items-center text-[#171916] [&::-webkit-details-marker]:hidden"><Menu className="h-4 w-4 group-open:hidden" /><X className="hidden h-4 w-4 group-open:block" /></summary>
              <nav aria-label="Mobile navigation" className="absolute right-0 top-12 z-40 grid w-64 gap-1 border border-[#171916]/10 bg-white/95 p-3 shadow-xl backdrop-blur-xl">
                {navigation.map((item) => <Link key={item.href} href={item.href} className="px-3 py-3 text-[10px] uppercase tracking-[0.16em] hover:bg-[#f0eee8]">{item.label}</Link>)}
                <Link href="/auth/login" className="mt-1 border-t border-[#171916]/10 px-3 py-4 text-[10px] uppercase tracking-[0.16em]">Customer account</Link>
              </nav>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}
