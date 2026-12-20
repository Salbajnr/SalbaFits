import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPublishedCollection } from "@/lib/catalogue/public-data";
import { CatalogueFallback } from "@/components/catalogue/published-products";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";

export const metadata: Metadata = { title: "Collection" };

export default function CollectionPage({
  params,
}: {
  params: Promise<{ collectionSlug: string }>;
}) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[70vh] bg-[#f7f5f0] text-[#171916]">
        <div className="mx-auto max-w-[1500px] px-6 py-12 md:px-10 lg:px-16">
          <Suspense fallback={<CatalogueFallback />}><CollectionContent params={params} /></Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

async function CollectionContent({
  params,
}: {
  params: Promise<{ collectionSlug: string }>;
}) {
  const { collectionSlug } = await params;
  const collection = await getPublishedCollection(collectionSlug);
  if (!collection) notFound();

  return (
    <>
      <Link href="/collections" className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.17em] text-[#55564f] hover:text-[#89734d]"><ArrowLeft className="h-3.5 w-3.5" /> All collections</Link>
      <section className="mt-8 border-b border-[#171916]/15 pb-10">
        <p className="text-[9px] uppercase tracking-[0.25em] text-[#89734d]">The SALBA selection</p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-6xl leading-none sm:text-7xl">{collection.name}</h1>
        {collection.description && <p className="mt-5 max-w-2xl text-sm leading-7 text-[#55564f]">{collection.description}</p>}
      </section>
      {!collection.products.length && <p className="py-16 text-sm text-[#55564f]">There are no published pieces in this collection just yet.</p>}
      {collection.products.length > 0 && <ul className="grid gap-x-5 gap-y-9 py-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-7">{collection.products.map((product) => {
        const image = product.images[0];
        const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const imageUrl = image && baseUrl ? `${new URL(baseUrl).origin}/storage/v1/object/public/product-images/${image.storage_path.split("/").map(encodeURIComponent).join("/")}` : null;
        return <li key={product.id} className="group"><Link href={`/products/${product.slug}`} className="block"><div className="relative aspect-[4/5] overflow-hidden bg-[#e8e3da]">{imageUrl ? <Image src={imageUrl} alt={image.alt_text ?? product.name} fill unoptimized className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" /> : <div className="grid h-full place-items-center font-[family-name:var(--font-display)] text-4xl text-[#171916]/30">SALBA FITS</div>}<span className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-[#f7f5f0] opacity-0 transition group-hover:opacity-100"><ArrowUpRight className="h-4 w-4" /></span></div><p className="mt-4 text-[8px] uppercase tracking-[0.18em] text-[#89734d]">{product.categoryName ?? product.product_type.replaceAll("_", " ")}</p><div className="mt-1 flex items-start justify-between gap-3"><h2 className="font-[family-name:var(--font-display)] text-[27px] leading-tight">{product.name}</h2><span className="pt-1 text-[11px] text-[#55564f]">{product.base_price_ngn === null ? "Enquire" : `₦${Number(product.base_price_ngn).toLocaleString("en-NG")}`}</span></div><p className="mt-2 line-clamp-2 text-xs leading-5 text-[#55564f]">{product.description ?? "Designed and made with care in Jos, Nigeria."}</p></Link></li>;
      })}</ul>}
    </>
  );
}
