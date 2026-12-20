import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Collections" };

export default async function CollectionsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: collections, error } = await supabase
    .from("collections")
    .select("id,name,slug,published,created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load collections: ${error.message}`);

  return (
    <main className="mx-auto max-w-7xl p-5 sm:p-8 lg:p-10">
      <div className="flex items-end justify-between gap-5">
        <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">Catalogue</p><h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">Collections</h1></div>
        <Link href="/admin/collections/new" className="inline-flex items-center gap-2 rounded-sm bg-[#101722] px-4 py-3 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add collection</Link>
      </div>
      <section className="mt-7 overflow-hidden rounded-sm bg-white shadow-sm">
        {!collections?.length ? <p className="p-8 text-sm text-[#101722]/55">No collections yet. Create a collection and choose its products.</p> : (
          <ul className="divide-y divide-[#101722]/10">
            {collections.map((collection) => <li key={collection.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div><Link href={`/admin/collections/${collection.id}`} className="font-bold hover:text-[#8a6637]">{collection.name}</Link><p className="mt-1 text-xs text-[#101722]/55">/{collection.slug}</p></div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${collection.published ? "bg-green-50 text-green-800" : "bg-[#f6f3ee] text-[#101722]/55"}`}>{collection.published ? "Published" : "Draft"}</span>
            </li>)}
          </ul>
        )}
      </section>
    </main>
  );
}
