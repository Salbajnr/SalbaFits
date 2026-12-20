import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { CollectionForm } from "../collection-form";

export const metadata: Metadata = { title: "Add Collection" };

export default async function NewCollectionPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: products, error } = await supabase.from("products").select("id,name,status").neq("status", "archived").order("name");
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return (
    <main className="mx-auto max-w-5xl p-5 sm:p-8 lg:p-10">
      <Link href="/admin/collections" className="inline-flex items-center gap-2 text-sm font-bold text-[#8a6637]"><ArrowLeft className="h-4 w-4" /> Collections</Link>
      <h1 className="mt-5 font-[family-name:var(--font-display)] text-5xl">Add collection</h1>
      <CollectionForm products={products ?? []} selectedProducts={[]} />
    </main>
  );
}
