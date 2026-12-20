"use client";

import { useActionState } from "react";
import { saveCollection, type CollectionFormState } from "./actions";

type Product = { id: string; name: string; status: string };
type Collection = { id: string; name: string; slug: string; description: string | null; published: boolean };
const initialState: CollectionFormState = { error: null };

export function CollectionForm({
  collection,
  products,
  selectedProducts,
}: {
  collection?: Collection;
  products: Product[];
  selectedProducts: string[];
}) {
  const [state, action, pending] = useActionState(saveCollection, initialState);
  return (
    <form action={action} className="mt-6 space-y-6 rounded-sm bg-white p-6 shadow-sm">
      <input type="hidden" name="collectionId" value={collection?.id ?? ""} />
      {state.error && <p role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">Name<input name="name" required maxLength={120} defaultValue={collection?.name ?? ""} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
        <label className="text-sm font-bold">URL slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={collection?.slug ?? ""} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      </div>
      <label className="block text-sm font-bold">Description<textarea name="description" rows={4} maxLength={3000} defaultValue={collection?.description ?? ""} className="mt-2 w-full rounded-sm border border-[#101722]/15 p-3 font-normal" /></label>
      <label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" name="published" defaultChecked={collection?.published ?? false} className="h-4 w-4 accent-[#8a6637]" /> Publish collection</label>
      <fieldset>
        <legend className="font-[family-name:var(--font-display)] text-3xl">Products in this collection</legend>
        {products.length === 0 ? <p className="mt-3 text-sm text-[#101722]/55">Create products before adding them to a collection.</p> : (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {products.map((product) => (
              <label key={product.id} className="flex items-center gap-3 rounded-sm border border-[#101722]/10 p-3 text-sm">
                <input type="checkbox" name="productIds" value={product.id} defaultChecked={selectedProducts.includes(product.id)} className="h-4 w-4 accent-[#8a6637]" />
                <span className="flex-1">{product.name}</span><span className="text-xs capitalize text-[#101722]/50">{product.status}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <button disabled={pending} className="rounded-sm bg-[#101722] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{pending ? "Saving..." : collection ? "Save collection" : "Create collection"}</button>
    </form>
  );
}
