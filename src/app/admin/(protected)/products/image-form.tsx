"use client";

import { useActionState } from "react";
import { uploadProductImage, type ProductFormState } from "./actions";

const initialState: ProductFormState = { error: null };

export function ProductImageForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState(uploadProductImage, initialState);
  return (
    <form action={action} encType="multipart/form-data" className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
      <input type="hidden" name="productId" value={productId} />
      {state.error && <p role="alert" className="text-sm text-red-800 sm:col-span-3">{state.error}</p>}
      <label className="text-sm font-bold">
        Image file
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required className="mt-2 block w-full text-sm file:mr-3 file:rounded-sm file:border-0 file:bg-[#f6f3ee] file:px-3 file:py-2" />
      </label>
      <label className="text-sm font-bold">
        Image description
        <input name="altText" maxLength={200} placeholder="Describe the garment and view" className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" />
      </label>
      <button disabled={pending} className="self-end rounded-sm bg-[#101722] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
        {pending ? "Uploading..." : "Upload"}
      </button>
    </form>
  );
}
