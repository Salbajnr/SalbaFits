import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Globe2, HeartHandshake, MapPin, Ruler } from "lucide-react";
import { getPublishedProducts } from "@/lib/catalogue/public-data";

const assurances = [
  { icon: MapPin, title: "Made in Jos", text: "Thoughtfully made in Nigeria.", tilt: "lg:-rotate-1" },
  { icon: Ruler, title: "Personal fit", text: "Ready-to-wear and made to measure.", tilt: "lg:rotate-1" },
  { icon: Globe2, title: "Worldwide enquiries", text: "Ask us about delivery to you.", tilt: "lg:-rotate-1" },
  { icon: HeartHandshake, title: "Here to help", text: "We’ll help you find your fit.", tilt: "lg:rotate-1" },
];

export function FeaturedPieceFallback() {
  return <section className="min-h-[720px] animate-pulse bg-[#171916] px-6 py-16 md:px-10 lg:px-16" aria-label="Loading featured piece"><div className="mx-auto max-w-[1500px]"><div className="mx-auto h-4 w-32 bg-white/10" /><div className="mx-auto mt-5 h-12 max-w-md bg-white/10" /><div className="mt-12 grid gap-6 lg:grid-cols-2"><div className="h-[440px] bg-white/10" /><div className="h-[440px] bg-white/10" /></div></div></section>;
}

export async function FeaturedPiece() {
  const products = await getPublishedProducts();
  const product = products[0];
  const image = product?.images[0];
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const productImageUrl = image && projectUrl
    ? `${new URL(projectUrl).origin}/storage/v1/object/public/product-images/${image.storage_path.split("/").map(encodeURIComponent).join("/")}`
    : null;

  return (
    <section className="relative overflow-hidden bg-[#171916] px-6 pb-16 pt-16 text-white md:px-10 md:pb-20 lg:px-16 lg:pt-20">
      <div className="pointer-events-none absolute -right-48 -top-48 h-[520px] w-[520px] rounded-full border border-white/[0.06]" />
      <div className="relative mx-auto max-w-[1500px]">
        <div className="mx-auto max-w-2xl text-center"><div className="flex items-center justify-center gap-2 text-[9px] uppercase tracking-[0.26em] text-[#d8c6a2]"><span className="h-1.5 w-1.5 rounded-full bg-[#d8c6a2]" /> Featured piece</div><h2 className="mt-3 font-[family-name:var(--font-display)] text-5xl leading-none sm:text-6xl">A piece to make your own.</h2><p className="mt-4 text-sm text-white/60">Considered details. A more personal way to wear it.</p></div>

        <div className="mt-11 grid gap-5 lg:grid-cols-[.85fr_1.15fr] lg:gap-7">
          <article className="grid min-h-[470px] grid-rows-[1fr_auto] bg-[#f1eee7] text-[#171916] sm:min-h-[540px]">
            <div className="relative min-h-[300px] overflow-hidden bg-[#ddd8ce]">
              {productImageUrl ? <Image src={productImageUrl} alt={image?.alt_text ?? product?.name ?? "SALBA FITS featured design"} fill unoptimized className="object-cover transition duration-700 hover:scale-[1.025]" /> : <div className="grid h-full place-items-center font-[family-name:var(--font-display)] text-5xl text-[#171916]/25">SALBA FITS</div>}
              <span className="absolute left-4 top-4 bg-[#f7f5f0] px-3 py-2 text-[8px] uppercase tracking-[0.18em]">{product?.product_type === "made_to_measure" ? "Made to measure" : "Selected by SALBA"}</span>
            </div>
            <div className="flex flex-col gap-5 p-5 sm:p-7">
              <div className="flex items-start justify-between gap-5"><div><p className="text-[8px] uppercase tracking-[0.2em] text-[#89734d]">{product?.categoryName ?? "SALBA FITS"}</p><h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl">{product?.name ?? "Made personal."}</h3></div>{product && <p className="pt-5 text-xs">{product.base_price_ngn === null ? "Enquire for price" : `₦${Number(product.base_price_ngn).toLocaleString("en-NG")}`}</p>}</div>
              <p className="max-w-lg text-xs leading-6 text-[#55564f]">{product?.description ?? "Bring your idea to life with a made-to-measure piece, thoughtfully shaped around your style and fit."}</p>
              <Link href={product ? `/products/${product.slug}` : "/auth/register"} className="mt-auto inline-flex min-h-12 w-fit items-center gap-3 bg-[#171916] px-5 py-4 text-[9px] uppercase tracking-[0.16em] text-white transition hover:bg-[#89734d]">{product ? "Discover this piece" : "Start your order"}<ArrowRight className="h-4 w-4" /></Link>
            </div>
          </article>

          <div className="group relative min-h-[470px] overflow-hidden bg-[#30332e] sm:min-h-[540px]">
            <Image src="https://cdn.prod.website-files.com/6a087e29d6dec34825467b26/6a226a89b835ad0c8cbac2c0_1.webp" alt="Model wearing a refined navy everyday layer" fill unoptimized sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover object-center transition duration-700 group-hover:scale-[1.02]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />
            <div className="absolute left-5 top-5 border border-white/50 px-3 py-2 text-[8px] uppercase tracking-[0.18em]">The SALBA point of view</div>
            <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8"><p className="text-[9px] uppercase tracking-[0.24em] text-[#e6d6b8]">Made for the way you move</p><p className="mt-2 max-w-md font-[family-name:var(--font-display)] text-4xl leading-tight sm:text-5xl">Ease in every detail.</p><Link href="/collections" className="mt-5 inline-flex items-center gap-2 border-b border-white/60 pb-2 text-[9px] uppercase tracking-[0.16em] hover:border-white">Explore the collection <ArrowRight className="h-3.5 w-3.5" /></Link></div>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {assurances.map(({ icon: Icon, title, text, tilt }) => <article key={title} className={`border border-white/15 bg-[#20221e] p-5 transition duration-300 hover:-translate-y-1 hover:rotate-0 hover:bg-[#292b26] ${tilt}`}><Icon className="h-5 w-5 text-[#d8c6a2]" strokeWidth={1.4} /><h3 className="mt-5 font-[family-name:var(--font-display)] text-2xl">{title}</h3><p className="mt-1 text-[11px] leading-5 text-white/55">{text}</p></article>)}
        </div>
      </div>
    </section>
  );
}
