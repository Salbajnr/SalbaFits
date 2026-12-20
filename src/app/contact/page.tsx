import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Suspense } from "react";
import { ContactCopy, ContactCopyFallback } from "@/components/public/contact-copy";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[70vh] bg-[#f7f5f0] text-[#171916]">
        <section className="mx-auto max-w-[1500px] px-6 py-14 md:px-10 lg:px-16 lg:py-20">
          <p className="text-[9px] uppercase tracking-[0.25em] text-[#89734d]">Here to help</p>
          <div className="mt-3 grid gap-8 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
            <div><h1 className="max-w-xl font-[family-name:var(--font-display)] text-6xl leading-[1.02] sm:text-7xl">Let&apos;s talk about your next piece.</h1><p className="mt-6 max-w-md text-sm leading-7 text-[#55564f]">Whether you have a question about a design or would like to discuss a made-to-measure order, we’d be glad to hear from you.</p><div className="mt-8 border-t border-[#171916]/15 pt-5 text-[9px] uppercase tracking-[0.17em] text-[#77766e]">SALBA FITS · Jos, Nigeria · Worldwide enquiries</div></div>
            <div className="lg:pt-2"><Suspense fallback={<ContactCopyFallback />}><ContactCopy /></Suspense></div>
          </div>
        </section>
        <section className="bg-[#171916] px-6 py-12 text-white md:px-10 lg:px-16"><div className="mx-auto flex max-w-[1500px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[9px] uppercase tracking-[0.2em] text-[#d8c6a2]">Already know what you’re looking for?</p><h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl">Explore the SALBA selection.</h2></div><Link href="/collections" className="inline-flex w-fit items-center gap-3 border border-white/45 px-5 py-4 text-[9px] uppercase tracking-[0.16em] hover:bg-white hover:text-[#171916]">Browse collections <ArrowRight className="h-4 w-4" /></Link></div></section>
      </main>
      <SiteFooter />
    </>
  );
}
