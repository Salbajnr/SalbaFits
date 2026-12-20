import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogueFallback, PublishedProducts } from "@/components/catalogue/published-products";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";

export const metadata: Metadata = { title: "Collections" };

export default function CollectionsPage() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[70vh] bg-[#f7f5f0] text-[#171916]">
        <section className="border-b border-[#171916]/10 bg-[#eae7df] px-6 py-16 md:px-10 md:py-20 lg:px-16">
          <div className="mx-auto max-w-[1500px]">
            <p className="text-[9px] uppercase tracking-[0.25em] text-[#89734d]">The SALBA selection</p>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-6xl leading-none sm:text-7xl">All collections</h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-[#55564f]">Discover considered ready-to-wear and made-to-measure pieces, shaped around personal style and everyday life.</p>
            <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 border-t border-[#171916]/15 pt-5 text-[9px] uppercase tracking-[0.17em] text-[#55564f]"><span>Ready to wear</span><span>Made to measure</span><span>Made with care in Jos</span></div>
          </div>
        </section>
        <section id="shop-the-collection" className="mx-auto max-w-[1500px] px-6 py-14 md:px-10 lg:px-16">
          <div className="mb-8 flex items-end justify-between"><div><p className="text-[9px] uppercase tracking-[0.2em] text-[#89734d]">Find your fit</p><h2 className="mt-2 font-[family-name:var(--font-display)] text-4xl">Shop the collection</h2></div></div>
        <Suspense fallback={<CatalogueFallback />}>
          <PublishedProducts />
        </Suspense>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
