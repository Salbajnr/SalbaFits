"use client";

import { useActionState } from "react";
import { saveProductVariant, type ProductFormState } from "./actions";

type Variant = {
  id: string;
  name: string;
  sku: string | null;
  price_ngn: number | string | null;
  available: boolean;
};

const initialState: ProductFormState = { error: null };

function VariantEditor({
  productId,
  variant,
}: {
  productId: string;
  variant?: Variant;
}) {
  const [state, action, pending] = useActionState(saveProductVariant, initialState);
  return (
    <form action={action} className="grid gap-3 rounded-sm border border-[#101722]/10 p-4 sm:grid-cols-2">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="variantId" value={variant?.id ?? ""} />
      {state.error && <p role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">{state.error}</p>}
      <label className="text-sm font-bold">
        Variant name
        <input name="name" required maxLength={120} defaultValue={variant?.name ?? ""} placeholder="e.g. Medium / Navy" className="mt-2 h-10 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" />
      </label>
      <label className="text-sm font-bold">
        SKU (optional)
        <input name="sku" maxLength={100} defaultValue={variant?.sku ?? ""} className="mt-2 h-10 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" />
      </label>
      <label className="text-sm font-bold">
        Variant price (NGN, optional)
        <input name="price" type="number" min="0" step="0.01" defaultValue={variant?.price_ngn ?? ""} className="mt-2 h-10 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" />
      </label>
      <label className="flex items-center gap-2 self-end pb-2 text-sm font-bold">
        <input name="available" type="checkbox" defaultChecked={variant?.available ?? true} className="h-4 w-4 accent-[#101722]" />
        Available for orders
      </label>
      <button disabled={pending} className="rounded-sm border border-[#101722]/20 px-4 py-2 text-sm font-bold disabled:opacity-50 sm:col-span-2">
        {pending ? "Saving..." : variant ? "Save variant" : "Add variant"}
      </button>
    </form>
  );
}

export function ProductVariantsForm({
  productId,
  variants,
}: {
  productId: string;
  variants: Variant[];
}) {
  return (
    <div className="mt-6 space-y-4">
      <h3 className="text-lg font-bold">Variants</h3>
      {variants.length === 0 && <p className="text-sm text-[#101722]/55">No variants yet. Add sizes, colours, or other options as needed.</p>}
      {variants.map((variant) => <VariantEditor key={variant.id} productId={productId} variant={variant} />)}
      <VariantEditor productId={productId} />
    </div>
  );
}
