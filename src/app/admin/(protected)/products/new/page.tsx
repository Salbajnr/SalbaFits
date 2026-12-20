import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Add Product" };

export default async function NewProductPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: categories, error } = await supabase.from("product_categories").select("id,name").order("name");
  if (error) throw new Error(`Could not load product categories: ${error.message}`);

  return (
    <main className="mx-auto max-w-5xl p-5 sm:p-8 lg:p-10">
      <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm font-bold text-[#8a6637]"><ArrowLeft className="h-4 w-4" /> Products</Link>
      <h1 className="mt-5 font-[family-name:var(--font-display)] text-5xl">Add product</h1>
      <ProductForm categories={categories ?? []} />
    </main>
  );
}
