import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "../product-form";
import { ProductImageForm } from "../image-form";
import { ProductVariantsForm } from "../variants-form";
import { archiveProduct, removeProductImage } from "../actions";

export const metadata: Metadata = { title: "Manage Product" };

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  await requireAdmin();
  const { productId } = await params;
  if (!z.uuid().safeParse(productId).success) notFound();
  const supabase = await createClient();
  const [{ data: product, error }, { data: categories, error: categoriesError }, { data: images, error: imagesError }, { data: variants, error: variantsError }] = await Promise.all([
    supabase.from("products").select("id,name,slug,description,base_price_ngn,product_type,status,category_id").eq("id", productId).maybeSingle(),
    supabase.from("product_categories").select("id,name").order("name"),
    supabase.from("product_images").select("id,storage_path,alt_text,position").eq("product_id", productId).order("position"),
    supabase.from("product_variants").select("id,name,sku,price_ngn,available").eq("product_id", productId).order("name"),
  ]);
  if (error) throw new Error(`Could not load product: ${error.message}`);
  if (!product) notFound();
  if (categoriesError) throw new Error(`Could not load categories: ${categoriesError.message}`);
  if (imagesError) throw new Error(`Could not load product images: ${imagesError.message}`);
  if (variantsError) throw new Error(`Could not load product variants: ${variantsError.message}`);

  return (
    <main className="mx-auto max-w-5xl p-5 sm:p-8 lg:p-10">
      <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm font-bold text-[#8a6637]"><ArrowLeft className="h-4 w-4" /> Products</Link>
      <h1 className="mt-5 font-[family-name:var(--font-display)] text-5xl">Manage product</h1>
      <ProductForm product={product} categories={categories ?? []} />
      <section className="mt-8 rounded-sm bg-white p-6 shadow-sm">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Product variants</h2>
        <p className="mt-2 text-sm text-[#101722]/55">Manage size, colour, or other options. Unavailable variants are excluded from new orders.</p>
        <ProductVariantsForm productId={product.id} variants={variants ?? []} />
      </section>
      <section className="mt-8 rounded-sm bg-white p-6 shadow-sm">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Product images</h2>
        <ProductImageForm productId={product.id} />
        {(images ?? []).length > 0 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images?.map((image) => {
              const { data } = supabase.storage.from("product-images").getPublicUrl(image.storage_path);
              return (
                <article key={image.id} className="overflow-hidden rounded-sm border border-[#101722]/10">
                  <div className="relative aspect-square bg-[#f6f3ee]">
                    <Image src={data.publicUrl} alt={image.alt_text ?? ""} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                  </div>
                  <form action={removeProductImage} className="p-3">
                    <input type="hidden" name="productId" value={product.id} />
                    <input type="hidden" name="imageId" value={image.id} />
                    <button className="text-xs font-bold text-red-800">Remove image</button>
                  </form>
                </article>
              );
            })}
          </div>
        )}
      </section>
      {product.status !== "archived" && (
        <form action={archiveProduct} className="mt-8 rounded-sm border border-red-200 bg-white p-5">
          <input type="hidden" name="productId" value={product.id} />
          <p className="font-bold">Archive product</p>
          <p className="mt-1 text-sm text-[#101722]/60">This removes the product from the public catalogue while preserving its order history.</p>
          <button className="mt-4 rounded-sm border border-red-300 px-4 py-2 text-sm font-bold text-red-800">Archive</button>
        </form>
      )}
    </main>
  );
}
