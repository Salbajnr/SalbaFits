import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: products, error }, { data: categories, error: categoryError }] = await Promise.all([
    supabase.from("products").select("id,name,slug,product_type,status,base_price_ngn,created_at").order("created_at", { ascending: false }),
    supabase.from("product_categories").select("id,name").order("name"),
  ]);
  if (error) throw new Error(`Could not load products: ${error.message}`);
  if (categoryError) throw new Error(`Could not load product categories: ${categoryError.message}`);

  return (
    <main className="mx-auto max-w-7xl p-5 sm:p-8 lg:p-10">
      <div className="flex items-end justify-between gap-5">
        <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">Catalogue</p><h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">Products</h1></div>
        <Link href="/admin/products/new" className="inline-flex items-center gap-2 rounded-sm bg-[#101722] px-4 py-3 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add product</Link>
      </div>
      <section className="mt-7 overflow-hidden rounded-sm bg-white shadow-sm">
        {!products?.length ? <p className="p-8 text-sm text-[#101722]/55">No products yet. Create a product to start building the catalogue.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#f6f3ee] text-xs uppercase tracking-wide text-[#101722]/55"><tr><th className="px-5 py-3">Product</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Visibility</th><th className="px-5 py-3"></th></tr></thead>
              <tbody className="divide-y divide-[#101722]/10">
                {products.map((product) => <tr key={product.id}>
                  <td className="px-5 py-4 font-bold">{product.name}<p className="mt-1 text-xs font-normal text-[#101722]/55">/{product.slug}</p></td>
                  <td className="px-5 py-4 capitalize">{product.product_type.replaceAll("_", " ")}</td>
                  <td className="px-5 py-4">{product.base_price_ngn === null ? "—" : `₦${Number(product.base_price_ngn).toLocaleString("en-NG")}`}</td>
                  <td className="px-5 py-4 capitalize">{product.status}</td>
                  <td className="px-5 py-4 text-right"><Link href={`/admin/products/${product.id}`} className="font-bold text-[#8a6637]">Manage</Link></td>
                </tr>)}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="mt-4 text-xs text-[#101722]/50">{categories?.length ?? 0} categories configured.</p>
    </main>
  );
}
