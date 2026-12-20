"use client";

import { useActionState } from "react";
import { saveProduct, type ProductFormState } from "./actions";

type Category = { id: string; name: string };
type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  base_price_ngn: number | string | null;
  product_type: "made_to_measure" | "ready_to_wear";
  status: "draft" | "published" | "archived";
  category_id: string | null;
};

const initialState: ProductFormState = { error: null };

export function ProductForm({
  product,
  categories,
}: {
  product?: Product;
  categories: Category[];
}) {
  const [state, action, pending] = useActionState(saveProduct, initialState);

  return (
    <form action={action} className="mt-6 grid gap-5 rounded-sm bg-white p-6 shadow-sm sm:grid-cols-2">
      <input type="hidden" name="productId" value={product?.id ?? ""} />
      {state.error && <p role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">{state.error}</p>}
      <label className="text-sm font-bold">
        Product name
        <input name="name" required maxLength={120} defaultValue={product?.name ?? ""} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" />
      </label>
      <label className="text-sm font-bold">
        URL slug
        <input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={product?.slug ?? ""} placeholder="e.g. tailored-kaftan" className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" />
      </label>
      <label className="text-sm font-bold">
        Product type
        <select name="type" defaultValue={product?.product_type ?? "made_to_measure"} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal">
          <option value="made_to_measure">Made to measure</option>
          <option value="ready_to_wear">Ready to wear</option>
        </select>
      </label>
      <label className="text-sm font-bold">
        Price (NGN)
        <input name="price" type="number" min="0" step="0.01" defaultValue={product?.base_price_ngn ?? ""} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" />
      </label>
      <label className="text-sm font-bold">
        Category
        <select name="categoryId" defaultValue={product?.category_id ?? ""} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal">
          <option value="">Uncategorized</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
      <label className="text-sm font-bold">
        Visibility
        <select name="status" defaultValue={product?.status ?? "draft"} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal">
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </label>
      <label className="text-sm font-bold sm:col-span-2">
        Description
        <textarea name="description" rows={5} maxLength={5000} defaultValue={product?.description ?? ""} className="mt-2 w-full rounded-sm border border-[#101722]/15 p-3 font-normal" />
      </label>
      <button disabled={pending} className="rounded-sm bg-[#101722] px-5 py-3 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2">
        {pending ? "Saving..." : product ? "Save product" : "Create product"}
      </button>
    </form>
  );
}
