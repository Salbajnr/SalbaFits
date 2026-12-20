import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublishedProducts } from "@/lib/catalogue/public-data";

export function CatalogueFallback() {
  return (
    <div className="grid min-h-72 place-items-center bg-[#eae7df] p-8 text-center">
      <p className="text-[10px] uppercase tracking-[0.18em] text-[#55564f]">Loading the SALBA selection…</p>
    </div>
  );
}

export async function PublishedProducts() {
  const products = await getPublishedProducts();
  if (!products.length) {
    return (
      <div className="grid min-h-72 place-items-center bg-[#eae7df] p-8 text-center">
        <div>
          <p className="font-[family-name:var(--font-display)] text-3xl">New designs are on the way</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-[#101722]/60">
            Browse the collection again soon or create an account to begin a made-to-measure enquiry.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-7">
      {products.map((product) => {
        const image = product.images[0];
        const imageUrl = image ? publicImageUrl(image.storage_path) : null;
        return (
          <article key={product.id} className="group">
            <Link href={`/products/${product.slug}`} className="block">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#e8e3da]">
                {imageUrl ? (
                  <Image src={imageUrl} alt={image?.alt_text ?? product.name} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                ) : (
                  <div className="grid h-full place-items-center font-[family-name:var(--font-display)] text-4xl text-[#101722]/35">SALBA FITS</div>
                )}
                <span className="absolute left-3 top-3 bg-[#f7f5f0] px-3 py-2 text-[8px] uppercase tracking-[0.16em]">{product.product_type === "made_to_measure" ? "Made to measure" : "SALBA selection"}</span>
                <span className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-[#f7f5f0] text-[#171916] opacity-0 transition group-hover:opacity-100"><ArrowUpRight className="h-4 w-4" /></span>
              </div>
              <div className="pt-4">
                <p className="text-[8px] uppercase tracking-[0.18em] text-[#89734d]">{product.categoryName ?? product.product_type.replaceAll("_", " ")}</p>
                <div className="mt-1 flex items-start justify-between gap-3"><h2 className="font-[family-name:var(--font-display)] text-[27px] leading-tight">{product.name}</h2><p className="pt-1 text-[11px] text-[#55564f]">{product.base_price_ngn === null ? "Enquire" : `₦${Number(product.base_price_ngn).toLocaleString("en-NG")}`}</p></div>
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#101722]/60">{product.description ?? "Designed and made with care in Jos, Nigeria."}</p>
              </div>
            </Link>
          </article>
        );
      })}
    </div>
  );
}

function publicImageUrl(storagePath: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return "";
  const projectUrl = new URL(url);
  return `${projectUrl.origin}/storage/v1/object/public/product-images/${storagePath
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}
