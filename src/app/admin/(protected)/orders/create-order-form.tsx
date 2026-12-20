"use client";

import { useActionState, useState } from "react";
import { createAdminOrder, type CreateOrderState } from "./create-action";

const initialState: CreateOrderState = { error: null };
type CustomerOption = { id: string; label: string; reference: string | null };
type ProductOption = {
  id: string;
  name: string;
  price: string | number | null;
  variants: Array<{ id: string; name: string; price: string | number | null; available: boolean }>;
};

export function CreateOrderForm({
  customers,
  products,
}: {
  customers: CustomerOption[];
  products: ProductOption[];
}) {
  const [state, action, pending] = useActionState(createAdminOrder, initialState);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const selectedProduct = products.find((product) => product.id === selectedProductId);

  return (
    <form action={action} className="mt-6 grid gap-5 rounded-sm bg-white p-6 shadow-sm sm:grid-cols-2">
      {state.error && <p role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">{state.error}</p>}
      <label className="text-sm font-bold sm:col-span-2">
        Customer
        <select name="customerId" required defaultValue="" className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal">
          <option value="" disabled>Select a customer</option>
          {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.label}{customer.reference ? ` · ${customer.reference}` : ""}</option>)}
        </select>
      </label>
      <label className="text-sm font-bold">
        Published product
        <select name="productId" required value={selectedProductId} onChange={(event) => { setSelectedProductId(event.target.value); setSelectedVariantId(""); }} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal">
          <option value="" disabled>Select a product</option>
          {products.map((product) => <option key={product.id} value={product.id}>{product.name} {product.price === null ? "(price pending)" : `(₦${Number(product.price).toLocaleString("en-NG")})`}</option>)}
        </select>
      </label>
      <label className="text-sm font-bold">
        Variant (optional)
        <select name="variantId" value={selectedVariantId} onChange={(event) => setSelectedVariantId(event.target.value)} disabled={!selectedProduct} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal disabled:bg-[#f6f3ee]">
          <option value="">Use base product price</option>
          {(selectedProduct?.variants ?? []).filter((variant) => variant.available).map((variant) => (
            <option key={variant.id} value={variant.id}>{variant.name}{variant.price === null ? "" : ` (₦${Number(variant.price).toLocaleString("en-NG")})`}</option>
          ))}
        </select>
        <span className="mt-1 block text-xs font-normal text-[#101722]/50">Choose the product first. Only available variants for that product are listed.</span>
      </label>
      <label className="text-sm font-bold">
        Quantity
        <input name="quantity" type="number" min="1" max="100" defaultValue="1" required className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" />
      </label>
      <label className="text-sm font-bold">Country<input name="country" defaultValue="Nigeria" maxLength={100} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      <label className="text-sm font-bold">State / region<input name="state" maxLength={100} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      <label className="text-sm font-bold">City<input name="city" maxLength={100} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      <label className="text-sm font-bold">Postcode<input name="postcode" maxLength={30} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      <label className="text-sm font-bold">Fulfilment method<input name="deliveryMethod" maxLength={100} placeholder="Collection or dispatch arrangement" className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      <label className="text-sm font-bold sm:col-span-2">Destination address<textarea name="address" maxLength={500} rows={2} className="mt-2 w-full rounded-sm border border-[#101722]/15 p-3 font-normal" /></label>
      <label className="text-sm font-bold">Customer-facing order note<textarea name="customerNote" maxLength={2000} rows={3} className="mt-2 w-full rounded-sm border border-[#101722]/15 p-3 font-normal" /></label>
      <label className="text-sm font-bold">Item customization<textarea name="itemNote" maxLength={1000} rows={3} className="mt-2 w-full rounded-sm border border-[#101722]/15 p-3 font-normal" /></label>
      <p className="text-xs leading-5 text-[#101722]/55 sm:col-span-2">This creates a pending order request only. No payment is charged. If it is made-to-measure, attach a confirmed measurement record from the customer profile after creating the order.</p>
      <button disabled={pending || !customers.length || !products.length} className="rounded-sm bg-[#101722] px-5 py-3 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2">{pending ? "Creating order..." : "Create pending order"}</button>
    </form>
  );
}
