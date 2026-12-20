import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { getPublishedProducts } from "@/lib/catalogue/public-data";
import { CatalogueFallback } from "@/components/catalogue/published-products";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";

export const metadata: Metadata = { title: "Design Details" };

export default function ProductPage({
  params,
}: {
  params: Promise<{ productSlug: string }>;
}) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[70vh] bg-[#f7f5f0] text-[#171916]">
        <div className="mx-auto max-w-[1500px] px-6 py-9 md:px-10 lg:px-16 lg:py-12"><Suspense fallback={<CatalogueFallback />}><ProductContent params={params} /></Suspense></div>
      </main>
      <SiteFooter />
    </>
  );
}

async function ProductContent({
  params,
}: {
  params: Promise<{ productSlug: string }>;
}) {
  const { productSlug } = await params;
  const products = await getPublishedProducts();
  const product = products.find((item) => item.slug === productSlug);
  if (!product) notFound();

  return (
    <>
      <Link href="/collections" className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.17em] text-[#55564f] hover:text-[#89734d]"><ArrowLeft className="h-3.5 w-3.5" /> All collections</Link>
      <div className="mt-7 grid gap-10 lg:grid-cols-[1.15fr_.85fr] lg:gap-16">
        <div className="grid content-start gap-3 sm:grid-cols-2">
          {product.images.length ? product.images.map((image, index) => {
            const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
            if (!projectUrl) return null;
            const imageUrl = `${new URL(projectUrl).origin}/storage/v1/object/public/product-images/${image.storage_path.split("/").map(encodeURIComponent).join("/")}`;
            return (
              <div key={image.id} className={`relative aspect-[4/5] overflow-hidden bg-[#e8e3da] ${index === 0 ? "sm:col-span-2" : ""}`}>
                <Image src={imageUrl} alt={image.alt_text ?? product.name} fill unoptimized sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              </div>
            );
          }) : (
            <div className="grid aspect-[4/5] place-items-center bg-[#e8e3da] font-[family-name:var(--font-display)] text-5xl text-[#101722]/35 sm:col-span-2">SALBA FITS</div>
          )}
        </div>
        <section className="lg:sticky lg:top-8 lg:self-start lg:py-8">
          <p className="text-[9px] uppercase tracking-[0.25em] text-[#89734d]">{product.categoryName ?? product.product_type.replaceAll("_", " ")}</p>
          <h1 className="mt-3 max-w-2xl font-[family-name:var(--font-display)] text-5xl leading-[1.02] sm:text-6xl">{product.name}</h1>
          <p className="mt-5 border-b border-[#171916]/15 pb-5 text-sm">{product.base_price_ngn === null ? "Enquire for price" : `₦${Number(product.base_price_ngn).toLocaleString("en-NG")}`}</p>
          <p className="mt-6 whitespace-pre-line text-sm leading-7 text-[#55564f]">{product.description ?? "Designed and made with care in Jos, Nigeria."}</p>
          <div className="mt-7 border-y border-[#171916]/15 py-5 text-[9px] uppercase tracking-[0.15em] text-[#55564f]"><p>{product.product_type === "made_to_measure" ? "Made to measure" : "Ready to wear"}</p><p className="mt-2">Worldwide delivery by arrangement</p></div>
          <Link href="/auth/register" className="mt-8 inline-flex min-h-12 items-center gap-3 bg-[#171916] px-6 py-4 text-[9px] uppercase tracking-[0.16em] text-white hover:bg-[#89734d]">
            {product.product_type === "made_to_measure" ? "Request a made-to-measure order" : "Enquire about this design"}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-4 text-xs leading-5 text-[#77766e]">Create an account to start an enquiry and keep your preferences together.</p>
        </section>
      </div>
    </>
  );
}
