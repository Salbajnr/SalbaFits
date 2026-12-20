import type { Metadata } from "next";
import { Suspense } from "react";
import { AboutCopy, AboutCopyFallback } from "@/components/public/about-copy";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Ruler, Scissors, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";

export const metadata: Metadata = { title: "Our Story" };

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-[#f7f5f0] text-[#171916]">
        <section className="mx-auto grid max-w-[1500px] gap-10 px-6 py-12 md:px-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-16 lg:px-16 lg:py-16">
          <div><p className="text-[9px] uppercase tracking-[0.25em] text-[#89734d]">A little about us</p><Suspense fallback={<AboutCopyFallback />}><AboutCopy /></Suspense></div>
          <div className="relative aspect-[5/4] overflow-hidden bg-[#e8e3da]"><Image src="https://cdn.prod.website-files.com/6a098917cb336f165c68e3b7/6a250bbbde20611e2f01d70d_2.avif" alt="A considered contemporary fashion piece" fill unoptimized priority className="object-cover" /><span className="absolute bottom-4 left-4 bg-[#f7f5f0] px-3 py-2 text-[8px] uppercase tracking-[0.18em]">SALBA FITS · Jos, Nigeria</span></div>
        </section>
        <section className="bg-[#eae7df] px-6 py-16 md:px-10 lg:px-16 lg:py-20"><div className="mx-auto max-w-[1500px]"><p className="text-[9px] uppercase tracking-[0.25em] text-[#89734d]">What guides us</p><h2 className="mt-3 max-w-2xl font-[family-name:var(--font-display)] text-5xl leading-[1.02] sm:text-6xl">Good design begins with how you want to feel.</h2><div className="mt-10 grid gap-8 border-t border-[#171916]/15 pt-7 md:grid-cols-3 md:gap-12">{[{ icon: Sparkles, title: "Personal style", text: "Pieces that leave room for your own point of view." }, { icon: Ruler, title: "Considered fit", text: "Ready-to-wear and made-to-measure options to suit the way you dress." }, { icon: Scissors, title: "Thoughtful detail", text: "A careful approach to finish, form and the small things that matter." }].map(({ icon: Icon, title, text }, index) => <article key={title}><div className="flex items-center justify-between"><Icon className="h-5 w-5 text-[#89734d]" strokeWidth={1.5} /><span className="text-[9px] tracking-[0.16em] text-[#77766e]">0{index + 1}</span></div><h3 className="mt-6 font-[family-name:var(--font-display)] text-3xl">{title}</h3><p className="mt-3 max-w-sm text-sm leading-7 text-[#55564f]">{text}</p></article>)}</div></div></section>
        <section className="px-6 py-16 text-center md:px-10 lg:px-16 lg:py-20"><p className="text-[9px] uppercase tracking-[0.25em] text-[#89734d]">Your next favourite piece starts here</p><h2 className="mx-auto mt-3 max-w-2xl font-[family-name:var(--font-display)] text-5xl leading-[1.02] sm:text-6xl">Find something that feels like you.</h2><Link href="/collections" className="mt-7 inline-flex items-center gap-3 bg-[#171916] px-6 py-4 text-[9px] uppercase tracking-[0.16em] text-white hover:bg-[#89734d]">Explore all collections <ArrowRight className="h-4 w-4" /></Link></section>
      </main>
      <SiteFooter />
    </>
  );
}
