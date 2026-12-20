import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { CollectionForm } from "../collection-form";

export const metadata: Metadata = { title: "Manage Collection" };

export default async function CollectionDetailPage({ params }: { params: Promise<{ collectionId: string }> }) {
  await requireAdmin();
  const { collectionId } = await params;
  if (!z.uuid().safeParse(collectionId).success) notFound();
  const supabase = await createClient();
  const [{ data: collection, error }, { data: products, error: productsError }, { data: links, error: linksError }] = await Promise.all([
    supabase.from("collections").select("id,name,slug,description,published").eq("id", collectionId).maybeSingle(),
    supabase.from("products").select("id,name,status").neq("status", "archived").order("name"),
    supabase.from("product_collections").select("product_id").eq("collection_id", collectionId),
  ]);
  if (error) throw new Error(`Could not load collection: ${error.message}`);
  if (!collection) notFound();
  if (productsError) throw new Error(`Could not load products: ${productsError.message}`);
  if (linksError) throw new Error(`Could not load collection products: ${linksError.message}`);

  return (
    <main className="mx-auto max-w-5xl p-5 sm:p-8 lg:p-10">
      <Link href="/admin/collections" className="inline-flex items-center gap-2 text-sm font-bold text-[#8a6637]"><ArrowLeft className="h-4 w-4" /> Collections</Link>
      <h1 className="mt-5 font-[family-name:var(--font-display)] text-5xl">Manage collection</h1>
      <CollectionForm collection={collection} products={products ?? []} selectedProducts={(links ?? []).map((link) => link.product_id)} />
    </main>
  );
}
